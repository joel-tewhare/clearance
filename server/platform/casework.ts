import { randomUUID } from 'node:crypto'
import type { Knex } from 'knex'
import type {
  ConfirmationView,
  Persona,
  ProposalView,
  RunView,
} from '../../models/clearance.ts'
import { checkReadiness, fingerprintOf, loadDefinition } from './definitions.ts'
import { recordEvent } from './events.ts'
import { evidenceHash, findCase, retrieveEvidence } from './evidence.ts'
import { InferenceProvider, simulatedInference } from './inference.ts'
import { Refusal } from './refusal.ts'
import { runAgent } from './runtime.ts'
import { employeeRunView, savedHandoffs } from './views.ts'

const outcomeSummary = {
  proposed: 'work proposed for review',
  no_gap: 'no new work proposed',
  clarify: 'more detail needed',
  refused: 'request refused',
  rejected: 'AI response rejected',
  blocked: 'could not run',
}

/** One open research task per case: a second would ask the same question. */
async function openResearchTask(db: Knex, caseId: string) {
  return db('handoffs')
    .where({ case_id: caseId, kind: 'research-task' })
    .first()
}

export async function investigate(
  db: Knex,
  persona: Persona,
  caseId: string,
  input: { installationId?: unknown; enquiry?: unknown },
  infer: InferenceProvider = simulatedInference,
): Promise<RunView> {
  const { installationId, enquiry } = input
  if (
    typeof enquiry !== 'string' ||
    !enquiry.trim() ||
    enquiry.length > 500 ||
    typeof installationId !== 'string'
  )
    throw new Refusal(
      400,
      'invalid_enquiry',
      'Enter an enquiry of up to 500 characters and choose an agent.',
    )
  const kase = await findCase(db, persona.environment, caseId)
  const installation = await db('installations')
    .where({
      id: installationId,
      environment: persona.environment,
      active: true,
    })
    .first()
  if (!installation)
    throw new Refusal(
      409,
      'agent_unavailable',
      'That agent is not installed here any more. Reload the case to see the current agents.',
    )
  const agent = await loadDefinition(db, JSON.parse(installation.definition))
  if (fingerprintOf(agent) !== installation.fingerprint)
    throw new Refusal(
      409,
      'definition_changed',
      'The installed agent no longer matches what was deployed, so it was not run.',
    )

  const result = await runAgent(db, {
    kase,
    enquiry: enquiry.trim(),
    agent,
    agentVersion: installation.version_label,
    infer,
  })
  const { trace } = result
  let { proposed } = result
  const existing = await openResearchTask(db, kase.id)
  if (proposed?.kind === 'research-task' && existing) {
    proposed = null
    trace.outcome = 'no_gap'
    trace.code = 'already_open'
    trace.message = `Research task ${existing.reference} is already open for this question, so a second one was not proposed.`
  }

  const proposal: ProposalView | null = proposed && {
    id: randomUUID(),
    status: 'pending',
    ...proposed,
  }
  await db.transaction(async (trx) => {
    await trx('runs').insert({
      id: trace.id,
      environment: persona.environment,
      case_id: kase.id,
      persona_id: persona.id,
      installation_id: installation.id,
      fingerprint: installation.fingerprint,
      outcome: trace.outcome,
      code: trace.code,
      result: JSON.stringify(trace),
      created_at: trace.createdAt,
    })
    if (proposal)
      await trx('proposals').insert({
        id: proposal.id,
        run_id: trace.id,
        case_id: kase.id,
        persona_id: persona.id,
        installation_id: installation.id,
        kind: proposal.kind,
        status: proposal.status,
        content: JSON.stringify(proposal.content),
        evidence_hash: result.evidenceHash,
        created_at: trace.createdAt,
      })
    await recordEvent(trx, {
      environment: persona.environment,
      personaId: persona.id,
      caseId: kase.id,
      kind: `run_${trace.outcome}`,
      summary: `${persona.name} asked ${trace.agentName} ${trace.agentVersion}: ${outcomeSummary[trace.outcome]}`,
    })
  })
  return employeeRunView(trace, proposal)
}

async function findProposal(db: Knex, persona: Persona, id: string) {
  const row = await db('proposals')
    .join('cases', 'cases.id', 'proposals.case_id')
    .where({
      'proposals.id': id,
      'proposals.persona_id': persona.id,
      'cases.environment': persona.environment,
    })
    .first('proposals.*')
  if (!row) throw new Refusal(404, 'no_proposal', 'There is no such proposal.')
  return row
}

/** Returns why the reviewed proposal can no longer be saved, or null. */
async function whatChanged(
  db: Knex,
  persona: Persona,
  proposal: {
    case_id: string
    installation_id: string
    kind: string
    evidence_hash: string
  },
): Promise<string | null> {
  const kase = await findCase(db, persona.environment, proposal.case_id)
  if (kase.status !== 'open') return 'The case is no longer open.'

  const installation = await db('installations')
    .where({
      id: proposal.installation_id,
      environment: persona.environment,
      active: true,
    })
    .first()
  if (!installation)
    return 'The agent that prepared this has since been replaced.'
  const definition = JSON.parse(installation.definition)

  // The directory is not asked again: its answer was a lead when reviewed.
  const blocked = (
    await checkReadiness(db, definition, persona.environment)
  ).find((check) => !check.passed && check.stage !== 'connection')
  if (blocked) return blocked.detail
  if (
    fingerprintOf(await loadDefinition(db, definition)) !==
    installation.fingerprint
  )
    return 'The installed agent no longer matches what was deployed.'

  const evidence = await retrieveEvidence(
    db,
    persona.environment,
    definition.sources,
    kase,
    kase.id,
  )
  if (evidenceHash(kase, evidence) !== proposal.evidence_hash)
    return 'The evidence behind this proposal has changed since you reviewed it.'

  const existing =
    proposal.kind === 'research-task' && (await openResearchTask(db, kase.id))
  return existing
    ? `Research task ${existing.reference} is already open for this question.`
    : null
}

export async function confirmProposal(
  db: Knex,
  persona: Persona,
  id: string,
): Promise<ConfirmationView> {
  // Staleness is returned, not thrown, so that marking it stale is committed.
  const result = await db.transaction(
    async (trx): Promise<{ repeated: boolean } | { stale: string }> => {
      const proposal = await findProposal(trx, persona, id)
      if (proposal.status === 'confirmed') return { repeated: true }
      if (proposal.status === 'declined')
        throw new Refusal(
          409,
          'declined',
          'You declined this proposal. Investigate again to prepare a new one.',
        )
      if (proposal.status === 'stale')
        throw new Refusal(
          409,
          'stale',
          'This proposal is out of date. Investigate again to review a current one.',
        )

      const changed = await whatChanged(trx, persona, proposal)
      const event = {
        environment: persona.environment,
        personaId: persona.id,
        caseId: proposal.case_id,
      }
      if (changed) {
        await trx('proposals').where({ id }).update({ status: 'stale' })
        await recordEvent(trx, {
          ...event,
          kind: 'confirmation_stale',
          summary: `Not saved: ${changed}`,
        })
        return { stale: changed }
      }

      const saved = await trx('handoffs')
        .where({ case_id: proposal.case_id, kind: proposal.kind })
        .count({ n: '*' })
        .first()
      const prefix = proposal.kind === 'research-task' ? 'TASK' : 'BRIEF'
      const reference = `${prefix}-${proposal.case_id.replace(/\D/g, '')}-${Number(saved?.n) + 1}`
      await trx('handoffs').insert({
        id: randomUUID(),
        reference,
        proposal_id: id,
        case_id: proposal.case_id,
        persona_id: persona.id,
        kind: proposal.kind,
        content: proposal.content,
        created_at: new Date().toISOString(),
      })
      await trx('proposals').where({ id }).update({ status: 'confirmed' })
      await recordEvent(trx, {
        ...event,
        kind: 'handoff_saved',
        summary: `${persona.name} confirmed ${reference}`,
      })
      return { repeated: false }
    },
  )
  if ('stale' in result)
    throw new Refusal(
      409,
      'stale',
      `${result.stale} Investigate again to see where the case stands now.`,
    )
  const [handoff] = await savedHandoffs(db, { 'handoffs.proposal_id': id })
  if (!handoff) throw new Error('Saved handoff could not be read back')
  return { handoff, repeated: result.repeated }
}

export async function declineProposal(db: Knex, persona: Persona, id: string) {
  await db.transaction(async (trx) => {
    const proposal = await findProposal(trx, persona, id)
    if (proposal.status === 'declined') return
    if (proposal.status !== 'pending')
      throw new Refusal(
        409,
        'not_pending',
        `This proposal is already ${proposal.status}.`,
      )
    await trx('proposals').where({ id }).update({ status: 'declined' })
    await recordEvent(trx, {
      environment: persona.environment,
      personaId: persona.id,
      caseId: proposal.case_id,
      kind: 'proposal_declined',
      summary: `${persona.name} declined a proposal. Nothing was saved`,
    })
  })
}
