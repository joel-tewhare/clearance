import { randomUUID } from 'node:crypto'
import type { Knex } from 'knex'
import type {
  ConfirmationView,
  HandoffContent,
  ProposalView,
  RunView,
} from '../../models/clearance.ts'
import { checkResponse } from './checks.ts'
import {
  checkReadiness,
  fingerprintOf,
  hashOf,
  loadDefinition,
} from './definitions.ts'
import { questionText } from './findings.ts'
import { Actor, inDemonstration } from './demonstration.ts'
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

export async function investigate(
  db: Knex,
  actor: Actor,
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
  const kase = await findCase(db, actor.environment, caseId)
  const installation = await db('installations')
    .where({
      id: installationId,
      environment: actor.environment,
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
  const { trace, proposed } = result
  const proposal: ProposalView | null = proposed && {
    id: randomUUID(),
    status: 'pending',
    ...proposed,
  }
  await inDemonstration(db, actor, async (trx) => {
    await trx('runs').insert({
      id: trace.id,
      environment: actor.environment,
      case_id: kase.id,
      persona_id: actor.id,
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
        persona_id: actor.id,
        installation_id: installation.id,
        kind: proposal.kind,
        status: proposal.status,
        content: JSON.stringify(proposal.content),
        evidence_hash: result.evidenceHash,
        created_at: trace.createdAt,
      })
    await recordEvent(trx, {
      environment: actor.environment,
      personaId: actor.id,
      caseId: kase.id,
      kind: `run_${trace.outcome}`,
      summary: `${actor.name} asked ${trace.agentName} ${trace.agentVersion}: ${outcomeSummary[trace.outcome]}`,
    })
  })
  return employeeRunView(trace, proposal)
}

async function findProposal(db: Knex, actor: Actor, id: string) {
  const row = await db('proposals')
    .join('cases', 'cases.id', 'proposals.case_id')
    .where({
      'proposals.id': id,
      'proposals.persona_id': actor.id,
      'cases.environment': actor.environment,
    })
    .first('proposals.*')
  if (!row) throw new Refusal(404, 'no_proposal', 'There is no such proposal.')
  return row
}

/**
 * The content confirmation may save, taken from the run and the checked
 * response. Preserved proposal content is compared with that, and is not
 * itself the record.
 */
async function reviewedProposal(
  db: Knex,
  actor: Actor,
  proposal: {
    case_id: string
    installation_id: string
    run_id: string
    kind: string
    content: string
    evidence_hash: string
  },
): Promise<{ reason: string } | { content: HandoffContent }> {
  const kase = await findCase(db, actor.environment, proposal.case_id)
  if (kase.status !== 'open') return { reason: 'The case is no longer open.' }

  const installation = await db('installations')
    .where({
      id: proposal.installation_id,
      environment: actor.environment,
      active: true,
    })
    .first()
  if (!installation)
    return { reason: 'The agent that prepared this has since been replaced.' }
  const definition = JSON.parse(installation.definition)

  // The directory is not asked again, so an outage does not undo a retrieved
  // lead. Withdrawn permission does, for work that consulted it. Whether it
  // was consulted comes from the run, not from preserved proposal content.
  const run = await db('runs').where({ id: proposal.run_id }).first()
  const trace = JSON.parse(run.result)
  const irrelevant = ['operation', 'connection']
  if (trace.lookup?.status === 'not_needed') irrelevant.push('permission')
  const blocked = (
    await checkReadiness(db, definition, actor.environment)
  ).find((check) => !check.passed && !irrelevant.includes(check.stage))
  if (blocked) return { reason: blocked.detail }
  if (
    fingerprintOf(await loadDefinition(db, definition)) !==
    installation.fingerprint
  )
    return {
      reason: 'The installed agent no longer matches what was deployed.',
    }

  const evidence = await retrieveEvidence(
    db,
    actor.environment,
    definition.sources,
    kase,
    kase.id,
  )
  if (evidenceHash(kase, evidence) !== proposal.evidence_hash)
    return {
      reason:
        'The evidence behind this proposal has changed since you reviewed it.',
    }

  // Kept is not the same as acceptable: the stored response must still pass
  // the current checks, and the proposal must be what that response and run
  // support. The title and the lookup come from the case and the run.
  const checked = checkResponse(trace.response ?? '', {
    evidence: trace.evidence,
    lookup: trace.lookup?.status,
    permittedAction: (await loadDefinition(db, definition)).workflow.action,
  })
  const kind = (await loadDefinition(db, definition)).workflow.handoff
  const supported = checked.response &&
    trace.lookup && {
      title: `${kind === 'research-task' ? 'Establish the missing ownership of' : 'Brief for'} “${kase.title}” by ${kase.artist}`,
      recording: { right: 'recording', ...checked.response.recording },
      composition: { right: 'composition', ...checked.response.composition },
      leads: checked.response.leads,
      proposedUse: checked.response.proposedUse,
      openQuestions: checked.response.openQuestions.map(
        (code) => questionText[code],
      ),
      lookup: trace.lookup,
    }
  return supported &&
    proposal.kind === kind &&
    hashOf(JSON.parse(proposal.content)) === hashOf(supported)
    ? { content: supported }
    : {
        reason:
          'This proposal no longer meets the checks a response must pass.',
      }
}

export async function confirmProposal(
  db: Knex,
  actor: Actor,
  id: string,
): Promise<ConfirmationView> {
  // Staleness is returned, not thrown, so that marking it stale is committed.
  const result = await inDemonstration(
    db,
    actor,
    async (trx): Promise<{ repeated: boolean } | { stale: string }> => {
      const proposal = await findProposal(trx, actor, id)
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

      const reviewed = await reviewedProposal(trx, actor, proposal)
      const event = {
        environment: actor.environment,
        personaId: actor.id,
        caseId: proposal.case_id,
      }
      if ('reason' in reviewed) {
        await trx('proposals').where({ id }).update({ status: 'stale' })
        await recordEvent(trx, {
          ...event,
          kind: 'confirmation_stale',
          summary: `Not saved: ${reviewed.reason}`,
        })
        return { stale: reviewed.reason }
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
        persona_id: actor.id,
        kind: proposal.kind,
        content: JSON.stringify(reviewed.content),
        created_at: new Date().toISOString(),
      })
      await trx('proposals').where({ id }).update({ status: 'confirmed' })
      await recordEvent(trx, {
        ...event,
        kind: 'handoff_saved',
        summary: `${actor.name} confirmed ${reference}`,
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

export async function declineProposal(db: Knex, actor: Actor, id: string) {
  await inDemonstration(db, actor, async (trx) => {
    const proposal = await findProposal(trx, actor, id)
    if (proposal.status === 'declined') return
    if (proposal.status !== 'pending')
      throw new Refusal(
        409,
        'not_pending',
        `This proposal is already ${proposal.status}.`,
      )
    await trx('proposals').where({ id }).update({ status: 'declined' })
    await recordEvent(trx, {
      environment: actor.environment,
      personaId: actor.id,
      caseId: proposal.case_id,
      kind: 'proposal_declined',
      summary: `${actor.name} declined a proposal. Nothing was saved`,
    })
  })
}
