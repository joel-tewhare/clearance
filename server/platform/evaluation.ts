import { randomUUID } from 'node:crypto'
import type { Knex } from 'knex'
import type { Comparison, EvaluationDetail } from '../../models/clearance.ts'
import type { Expected } from '../db/baseline.ts'
import {
  AgentDefinition,
  checkReadiness,
  fingerprintOf,
  hashOf,
  loadDefinition,
} from './definitions.ts'
import { Actor, inDemonstration } from './demonstration.ts'
import { currentDraft, usableDraft } from './draft.ts'
import { recordEvent } from './events.ts'
import {
  CaseRecord,
  evidenceHash,
  findCase,
  retrieveEvidence,
} from './evidence.ts'
import { misbehaviour, simulatedInference } from './inference.ts'
import { Refusal } from './refusal.ts'
import { runAgent, RunResult } from './runtime.ts'
import { evaluationSummaries } from './views.ts'

const words = (value: string) => value.replace(/_/g, ' ')

interface ContractExample {
  example: {
    id: string
    case_id: string
    title: string
    expectation: string
    fixture: string | null
    expected: string
  }
  kase: CaseRecord
  evidence: string
}

/**
 * One reading of the contract an evaluation is judged against: each required
 * example, the case it runs on, and the Development evidence this definition
 * supplies to that case. Evidence the definition does not consult is left out,
 * so unrelated company data does not end the evaluation's use.
 */
async function readContract(
  db: Knex,
  definition: AgentDefinition,
): Promise<ContractExample[]> {
  const examples = await db('examples').orderBy('position')
  const inputs: ContractExample[] = []
  for (const example of examples) {
    const kase = await findCase(db, 'development', example.case_id)
    const evidence = await retrieveEvidence(
      db,
      'development',
      definition.sources,
      kase,
      kase.id,
    )
    inputs.push({ example, kase, evidence: evidenceHash(kase, evidence) })
  }
  return inputs
}

function contractHash(
  definition: AgentDefinition,
  inputs: ContractExample[],
): string {
  return hashOf({
    definition,
    inputs: inputs.map(({ example, kase, evidence }) => ({
      id: example.id,
      caseId: example.case_id,
      title: example.title,
      expectation: example.expectation,
      fixture: example.fixture,
      expected: example.expected,
      enquiry: kase.enquiry,
      caseTitle: kase.title,
      caseArtist: kase.artist,
      evidence,
    })),
  })
}

export async function evaluationContract(
  db: Knex,
  definition: AgentDefinition,
): Promise<string> {
  return contractHash(definition, await readContract(db, definition))
}

/** The contract recorded for a stored definition, or null if it cannot be read. */
export async function contractOf(
  db: Knex,
  definition: string,
): Promise<string | null> {
  try {
    return await evaluationContract(db, JSON.parse(definition))
  } catch (error) {
    if (error instanceof Refusal) return null
    throw error
  }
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
  // Read the contract once, then run against that same reading.
  const recorded = JSON.parse(JSON.stringify(draft.definition))
  const inputs = await readContract(db, recorded)
  const requirements = contractHash(recorded, inputs)
  for (const { example, kase, evidence } of inputs) {
    const result = await runAgent(db, {
      kase,
      enquiry: kase.enquiry,
      agent,
      agentVersion: 'draft',
      infer: example.fixture
        ? misbehaviour[example.fixture]
        : simulatedInference,
    })
    // A run that retrieved evidence must have used the evidence in the contract.
    if (result.trace.evidence.length > 0 && result.evidenceHash !== evidence)
      throw new Refusal(
        409,
        'contract_changed',
        'The examples or their evidence changed while this evaluation was running, so nothing was recorded. Evaluate again.',
      )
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
    // The inputs used must still be the inputs in force, or nothing is recorded.
    if ((await evaluationContract(trx, recorded)) !== requirements)
      throw new Refusal(
        409,
        'contract_changed',
        'The examples or their evidence changed while this evaluation was running, so nothing was recorded. Evaluate again.',
      )
    await trx('evaluations').insert({
      id,
      fingerprint,
      definition: JSON.stringify(recorded),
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
  const summary = (
    await evaluationSummaries(db, draft?.fingerprint ?? null)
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
