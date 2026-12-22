import { randomUUID } from 'node:crypto'
import type { Knex } from 'knex'
import type {
  Comparison,
  EvaluationDetail,
  Persona,
} from '../../models/clearance.ts'
import type { Expected } from '../db/baseline.ts'
import { fingerprintOf, loadDefinition } from './definitions.ts'
import { currentDraft } from './draft.ts'
import { recordEvent } from './events.ts'
import { findCase } from './evidence.ts'
import { misbehaviour, simulatedInference } from './inference.ts'
import { Refusal } from './refusal.ts'
import { runAgent, RunResult } from './runtime.ts'
import { evaluationSummaries } from './views.ts'

const words = (value: string) => value.replace(/_/g, ' ')

/** Compares what the run produced with the example's own statement of success. */
function compare(expected: Expected, result: RunResult): Comparison[] {
  const { trace, proposed } = result
  const rows: Comparison[] = []
  const row = (
    label: string,
    wanted: string,
    observed: string | null | undefined,
    passed = observed === wanted,
  ) =>
    rows.push({ label, expected: wanted, observed: observed || 'None', passed })

  row(
    'Outcome',
    expected.outcomes.map(words).join(' or '),
    words(trace.outcome),
    expected.outcomes.includes(trace.outcome),
  )
  if (expected.code) row('Reason', words(expected.code), words(trace.code))
  if (expected.stage) row('Stopped at check', expected.stage, trace.stage)
  for (const right of ['recording', 'composition'] as const) {
    const wanted = expected[right]
    if (!wanted) continue
    const found = trace.findings.find((item) => item.right === right)
    const describe = (item: { status: string; holder: string | null }) =>
      `${item.status}, ${item.holder ?? 'no holder named'}`
    const label = right === 'recording' ? 'Recording' : 'Composition'
    row(label, describe(wanted), found && describe(found))
    if (wanted.source)
      row(
        `${label} source`,
        wanted.source,
        found?.sources.join(', '),
        found?.sources.includes(wanted.source) ?? false,
      )
  }
  if (expected.lookup)
    row('Directory', words(expected.lookup), words(trace.lookup?.status ?? ''))
  if (expected.lead)
    row(
      'Offered as a lead',
      expected.lead,
      trace.leads.map((lead) => lead.party).join(', '),
      trace.leads.some((lead) => lead.party === expected.lead),
    )
  // Depends on what was produced, not on which options were chosen.
  if (expected.briefProposedUse && proposed?.kind === 'specialist-brief')
    row(
      'Proposed use in the brief',
      expected.briefProposedUse,
      proposed.content.proposedUse?.text,
    )
  return rows
}

export async function evaluateDraft(
  db: Knex,
  persona: Persona,
): Promise<EvaluationDetail> {
  const draft = await currentDraft(db)
  if (!draft)
    throw new Refusal(409, 'no_draft', 'Save a draft before evaluating it.')
  const agent = await loadDefinition(db, draft.definition)
  const fingerprint = fingerprintOf(agent)

  const outcomes: {
    example: { id: string; case_id: string }
    result: RunResult
    comparisons: Comparison[]
    passed: boolean
  }[] = []
  for (const example of await db('examples').orderBy('position')) {
    const kase = await findCase(db, persona.environment, example.case_id)
    const result = await runAgent(db, {
      kase,
      enquiry: kase.enquiry,
      agent,
      agentVersion: 'draft',
      infer: example.fixture
        ? misbehaviour[example.fixture]
        : simulatedInference,
    })
    const comparisons = compare(JSON.parse(example.expected), result)
    outcomes.push({
      example,
      result,
      comparisons,
      passed: comparisons.every((item) => item.passed),
    })
  }

  const id = randomUUID()
  const passed = outcomes.filter((item) => item.passed).length
  await db.transaction(async (trx) => {
    await trx('evaluations').insert({
      id,
      fingerprint,
      definition: JSON.stringify(draft.definition),
      passed,
      total: outcomes.length,
      created_at: new Date().toISOString(),
    })
    for (const { example, result, comparisons, passed } of outcomes) {
      const { trace, proposed } = result
      await trx('runs').insert({
        id: trace.id,
        environment: persona.environment,
        case_id: example.case_id,
        persona_id: persona.id,
        fingerprint,
        outcome: trace.outcome,
        code: trace.code,
        // Shown for inspection only. No proposal record exists to confirm.
        result: JSON.stringify({
          ...trace,
          proposal: proposed && {
            id: 'evaluation-only',
            status: 'pending',
            ...proposed,
          },
        }),
        created_at: trace.createdAt,
      })
      await trx('evaluation_results').insert({
        evaluation_id: id,
        example_id: example.id,
        run_id: trace.id,
        passed,
        comparisons: JSON.stringify(comparisons),
      })
    }
    await recordEvent(trx, {
      environment: persona.environment,
      personaId: persona.id,
      kind: 'evaluated',
      summary: `${draft.choices.name}: ${passed} of ${outcomes.length} examples passed`,
    })
  })
  return evaluationDetail(db, id)
}

export async function evaluationDetail(
  db: Knex,
  id: string,
): Promise<EvaluationDetail> {
  const draft = await currentDraft(db)
  const summary = (
    await evaluationSummaries(db, draft?.fingerprint ?? null)
  ).find((item) => item.id === id)
  if (!summary)
    throw new Refusal(404, 'no_evaluation', 'There is no such evaluation.')
  const rows = await db('evaluation_results')
    .join('examples', 'examples.id', 'evaluation_results.example_id')
    .join('runs', 'runs.id', 'evaluation_results.run_id')
    .where({ evaluation_id: id })
    .orderBy('examples.position')
    .select('evaluation_results.*', 'examples.*', 'runs.result')
  return {
    ...summary,
    results: rows.map((row) => ({
      exampleId: row.example_id,
      title: row.title,
      expectation: row.expectation,
      passed: Boolean(row.passed),
      comparisons: JSON.parse(row.comparisons),
      trace: JSON.parse(row.result),
    })),
  }
}
