import { randomUUID } from 'node:crypto'
import type { Knex } from 'knex'
import type { Comparison, EvaluationDetail } from '../../models/clearance.ts'
import type { Expected } from '../db/baseline.ts'
import { checkReadiness, fingerprintOf, loadDefinition } from './definitions.ts'
import { Actor, inDemonstration } from './demonstration.ts'
import { currentDraft, usableDraft } from './draft.ts'
import { hashOf } from './definitions.ts'
import { recordEvent } from './events.ts'
import { findCase } from './evidence.ts'
import { misbehaviour, simulatedInference } from './inference.ts'
import { Refusal } from './refusal.ts'
import { runAgent, RunResult } from './runtime.ts'
import { evaluationSummaries } from './views.ts'

const words = (value: string) => value.replace(/_/g, ' ')

/**
 * Everything an evaluation is judged against: each example, its enquiry and
 * what it expects. An evaluation is evidence only while this is unchanged.
 */
export async function requirementsNow(db: Knex): Promise<string> {
  const rows = await db('examples')
    .join('cases', 'cases.id', 'examples.case_id')
    .orderBy('examples.position')
    .select(
      'examples.id',
      'examples.title',
      'examples.expectation',
      'examples.fixture',
      'examples.expected',
      'cases.enquiry',
    )
  return hashOf(rows)
}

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
  actor: Actor,
): Promise<EvaluationDetail> {
  const draft = await usableDraft(db)
  const blocked = (
    await checkReadiness(db, draft.definition, actor.environment)
  ).find((check) => !check.passed)
  if (blocked) throw new Refusal(409, 'not_ready', blocked.detail)
  const agent = await loadDefinition(db, draft.definition)
  const fingerprint = fingerprintOf(agent)

  const outcomes: {
    example: { id: string; case_id: string; title: string; expectation: string }
    result: RunResult
    comparisons: Comparison[]
    passed: boolean
  }[] = []
  const requirements = await requirementsNow(db)
  for (const example of await db('examples').orderBy('position')) {
    const kase = await findCase(db, actor.environment, example.case_id)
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
  await inDemonstration(db, actor, async (trx) => {
    await trx('evaluations').insert({
      id,
      fingerprint,
      definition: JSON.stringify(draft.definition),
      requirements,
      passed,
      total: outcomes.length,
      created_at: new Date().toISOString(),
    })
    for (const { example, result, comparisons, passed } of outcomes) {
      const { trace, proposed } = result
      await trx('runs').insert({
        id: trace.id,
        environment: actor.environment,
        case_id: example.case_id,
        persona_id: actor.id,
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
        title: example.title,
        expectation: example.expectation,
        run_id: trace.id,
        passed,
        comparisons: JSON.stringify(comparisons),
      })
    }
    await recordEvent(trx, {
      environment: actor.environment,
      personaId: actor.id,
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
  const fingerprint =
    draft?.fingerprint ??
    (draft &&
      (await db('evaluations').orderByRaw('rowid desc')).find((row) => {
        const { name, supplementarySource, handoff } = JSON.parse(
          row.definition,
        )
        return (
          name === draft.choices.name &&
          supplementarySource === draft.choices.supplementarySource &&
          handoff === draft.choices.handoff
        )
      })?.fingerprint) ??
    null
  const summary = (
    await evaluationSummaries(db, fingerprint, await requirementsNow(db))
  ).find((item) => item.id === id)
  if (!summary)
    throw new Refusal(404, 'no_evaluation', 'There is no such evaluation.')
  // The example as it was when judged. Results from before that was kept
  // fall back to the example as it is now.
  const rows = await db('evaluation_results')
    .join('examples', 'examples.id', 'evaluation_results.example_id')
    .join('runs', 'runs.id', 'evaluation_results.run_id')
    .where({ evaluation_id: id })
    .orderBy('examples.position')
    .select(
      'evaluation_results.*',
      'runs.result',
      db.raw('coalesce(evaluation_results.title, examples.title) as title'),
      db.raw(
        'coalesce(evaluation_results.expectation, examples.expectation) as expectation',
      ),
    )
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
