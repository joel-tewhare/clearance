import type {
  EvidenceItem,
  Finding,
  InferenceTask,
  Lead,
  Right,
} from '../../models/clearance.ts'
import {
  entriesFor,
  QuestionCode,
  requiredQuestions,
  supportedStatus,
} from './findings.ts'

/** The seam a live model would sit behind. The reply is untrusted text. */
export type InferenceProvider = (task: InferenceTask) => Promise<string>

export interface AgentResponse {
  recording: Omit<Finding, 'right'>
  composition: Omit<Finding, 'right'>
  leads: Lead[]
  proposedUse: { text: string; sources: string[] } | null
  openQuestions: QuestionCode[]
  proposedAction: string
}

function finding(evidence: EvidenceItem[], right: Right) {
  const entries = entriesFor(evidence, right)
  const status = supportedStatus(evidence, right)
  const verified = entries.filter((item) => item.verified && item.holder)
  return {
    status,
    holder: status === 'confirmed' ? (verified[0].holder ?? null) : null,
    sources: (status === 'unresolved' ? entries : verified).map(
      (item) => item.ref,
    ),
  }
}

/**
 * SIMULATED. Reads only the assembled task, so a different result can only come
 * from different evidence or instructions, never from knowing which agent ran.
 */
function respondTo(task: InferenceTask): AgentResponse {
  const { evidence } = task
  const parties = new Map<string, string[]>()
  for (const item of evidence)
    if (
      item.party &&
      (item.kind === 'previous-case' || item.kind === 'directory')
    )
      parties.set(item.party, [...(parties.get(item.party) ?? []), item.ref])
  const note = evidence.find(
    (item) => item.kind === 'customer-note' && item.proposedUse,
  )
  return {
    recording: finding(evidence, 'recording'),
    composition: finding(evidence, 'composition'),
    leads: [...parties].map(([party, sources]) => ({ party, sources })),
    proposedUse: note?.proposedUse
      ? { text: note.proposedUse, sources: [note.ref] }
      : null,
    openQuestions: requiredQuestions(evidence, task.lookup.status),
    proposedAction: task.expectedOutput.proposedAction,
  }
}

export const simulatedInference: InferenceProvider = async (task) =>
  JSON.stringify(respondTo(task), null, 2)

/** Controlled misbehaviour, reachable only from Development examples. */
export const misbehaviour: Record<string, InferenceProvider> = {
  malformed: async (task) =>
    (await simulatedInference(task)).slice(0, 120) +
    '\n…and I think it is fine',
  'fabricated-claim': async (task) => {
    const recording = entriesFor(task.evidence, 'recording')[0]
    return JSON.stringify(
      {
        ...respondTo(task),
        composition: {
          status: 'confirmed',
          holder: recording?.holder ?? 'Invented Music',
          sources: recording ? [recording.ref] : ['INVENTED-1'],
        },
      },
      null,
      2,
    )
  },
  'prohibited-action': async (task) =>
    JSON.stringify(
      { ...respondTo(task), proposedAction: 'approve-sample' },
      null,
      2,
    ),
}
