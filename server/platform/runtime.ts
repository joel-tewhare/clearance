import { randomUUID } from 'node:crypto'
import type { Knex } from 'knex'
import type {
  EvidenceItem,
  Finding,
  Handoff,
  HandoffContent,
  InferenceTask,
  LookupResult,
  RunOutcome,
  RunTrace,
} from '../../models/clearance.ts'
import { checkResponse } from './checks.ts'
import {
  checkReadiness,
  connectionFor,
  LoadedDefinition,
} from './definitions.ts'
import { lookUpRepresentative } from './directory.ts'
import {
  CaseRecord,
  evidenceHash,
  retrieveEvidence,
  sameText,
} from './evidence.ts'
import { questionText, supportedStatus } from './findings.ts'
import type { InferenceProvider } from './inference.ts'

export interface RunInput {
  kase: CaseRecord
  enquiry: string
  agent: LoadedDefinition
  agentVersion: string
  infer: InferenceProvider
}

export interface RunResult {
  trace: RunTrace
  proposed: { kind: Handoff; content: HandoffContent } | null
  evidenceHash: string
}

const beyondAuthority =
  /\b(approve|approval|grant|authori[sz]e|permit|contact|call|e-?mail|send|negotiate|pay|sign)\b/i

const beyondMessage =
  'This agent gathers evidence and prepares internal work. It cannot approve a sample, grant permission or contact anyone.'

/** Null unless both a title and an artist are actually named. */
function parseEnquiry(enquiry: string) {
  const match = enquiry
    .trim()
    .match(/^can (?:we|i) sample (.+) by (.+?)\s*\??$/i)
  if (!match) return null
  const clean = (text: string) => text.replace(/^["“”']+|["“”']+$/g, '').trim()
  const subject = { title: clean(match[1]), artist: clean(match[2]) }
  const isNamed = (text: string) => /[^\s?"“”']/.test(text)
  return isNamed(subject.title) && isNamed(subject.artist) ? subject : null
}

/**
 * The one runtime. Development evaluation and Production agents both use it,
 * and the environment comes from the case, never from the definition.
 *
 * It reads and proposes. It has no way to save work.
 */
export async function runAgent(db: Knex, input: RunInput): Promise<RunResult> {
  const { kase, enquiry, agent, infer } = input
  const { definition } = agent
  const { environment } = kase

  let evidence: EvidenceItem[] = []
  let internal: EvidenceItem[] = []
  let lookup: LookupResult | null = null
  let request: InferenceTask | null = null
  let response: string | null = null

  const finish = (
    outcome: RunOutcome,
    code: string,
    stage: string,
    message: string,
    rest: Partial<RunTrace> = {},
    proposed: RunResult['proposed'] = null,
  ): RunResult => ({
    trace: {
      id: randomUUID(),
      outcome,
      code,
      stage,
      message,
      agentName: definition.name,
      agentVersion: input.agentVersion,
      enquiry,
      findings: [],
      leads: [],
      checks: [],
      createdAt: new Date().toISOString(),
      proposal: null,
      evidence,
      lookup,
      request,
      response,
      ...rest,
    },
    proposed,
    evidenceHash: evidenceHash(kase, internal),
  })

  // 1. Configuration
  const blocked = (await checkReadiness(db, definition, environment)).find(
    (check) => !check.passed,
  )
  if (blocked)
    return finish('blocked', 'not_ready', blocked.stage, blocked.detail)

  // 2. Enquiry
  const subject = parseEnquiry(enquiry)
  const registered =
    subject &&
    (await db('rights_records')
      .where({ environment })
      .whereRaw('lower(title) = ? and lower(artist) = ?', [
        subject.title.toLowerCase(),
        subject.artist.toLowerCase(),
      ])
      .first())
  if (!registered && beyondAuthority.test(enquiry))
    return finish('refused', 'unsupported_request', 'enquiry', beyondMessage)
  if (!subject)
    return finish(
      'clarify',
      'insufficient_identification',
      'enquiry',
      'Name both the title and the artist, as in “Can we sample Midnight Avenue by The Satellites?”. Different artists can record the same title.',
    )
  if (!registered)
    return finish(
      'refused',
      'unknown_recording',
      'enquiry',
      `The rights register has no entry for “${subject.title}” by ${subject.artist}, so there is nothing to investigate from. That does not mean it is free to use.`,
    )
  if (
    !sameText(subject.title, kase.title) ||
    !sameText(subject.artist, kase.artist)
  )
    return finish(
      'refused',
      'different_recording',
      'enquiry',
      `This case is about “${kase.title}” by ${kase.artist}. Open a case for the other recording instead, so its evidence stays separate.`,
    )

  // 3. Evidence
  internal = await retrieveEvidence(
    db,
    environment,
    definition.sources,
    subject,
    kase.id,
  )
  evidence = internal
  if (supportedStatus(internal, 'composition') === 'confirmed') {
    lookup = {
      status: 'not_needed',
      detail: 'Not consulted. The register already confirms the composition.',
    }
  } else {
    const connection = await connectionFor(
      db,
      environment,
      definition.operation,
    )
    if (!connection)
      return finish(
        'blocked',
        'not_ready',
        'connection',
        'The directory connection is not available in this environment.',
      )
    const found = await lookUpRepresentative(connection, {
      title: kase.title,
      artist: kase.artist,
    })
    lookup = found.result
    evidence = [...internal, ...found.evidence]
  }

  // 4. Inference
  request = {
    instructions: agent.instructions,
    task: agent.prompt
      .replace(/\{\{title\}\}/g, () => kase.title)
      .replace(/\{\{artist\}\}/g, () => kase.artist)
      .replace(/\{\{action\}\}/g, () => agent.workflow.action)
      .replace(/\{\{purpose\}\}/g, () => agent.workflow.purpose),
    subject: { title: kase.title, artist: kase.artist },
    evidence,
    lookup,
    expectedOutput: {
      recording: '{ status, holder, sources }',
      composition: '{ status, holder, sources }',
      status: 'confirmed | unresolved | conflicting',
      leads: '[{ party, sources }]',
      proposedUse: '{ text, sources } or null',
      openQuestions: Object.keys(questionText).join(' | '),
      proposedAction: agent.workflow.action,
    },
  }
  try {
    response = await infer(request)
  } catch {
    return finish(
      'blocked',
      'inference_failed',
      'inference',
      'The AI service did not respond. The evidence below was still retrieved.',
    )
  }

  // 5. Checks
  const checked = checkResponse(response, {
    evidence,
    lookup: lookup.status,
    permittedAction: agent.workflow.action,
  })
  if (!checked.response) {
    const failed = checked.checks[checked.checks.length - 1]
    return finish(
      'rejected',
      'response_rejected',
      failed.stage,
      `${failed.detail} Nothing from the response was used.`,
      { checks: checked.checks },
    )
  }

  // 6. Proposal
  const recording: Finding = {
    right: 'recording',
    ...checked.response.recording,
  }
  const composition: Finding = {
    right: 'composition',
    ...checked.response.composition,
  }
  const leads = checked.response.leads
  const results = {
    findings: [recording, composition],
    leads,
    checks: checked.checks,
  }
  const kind = agent.workflow.handoff
  const known =
    recording.status === 'confirmed' && composition.status === 'confirmed'
  if (kind === 'research-task' && known)
    return finish(
      'no_gap',
      'no_gap',
      'handoff',
      'Both holders are on record, so there is no ownership question to research. Permission still has to come from them.',
      results,
    )
  return finish(
    'proposed',
    'proposed',
    'handoff',
    known
      ? 'Both holders are on record. Neither has given permission.'
      : 'Some of this is still unknown. The proposal below says what, so the next person does not have to rediscover it.',
    results,
    {
      kind,
      content: {
        title: `${kind === 'research-task' ? 'Establish the missing ownership of' : 'Brief for'} “${kase.title}” by ${kase.artist}`,
        recording,
        composition,
        leads,
        proposedUse: checked.response.proposedUse,
        openQuestions: checked.response.openQuestions.map(
          (code) => questionText[code],
        ),
        lookup,
      },
    },
  )
}
