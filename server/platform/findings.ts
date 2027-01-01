import type {
  EvidenceItem,
  FindingStatus,
  LookupStatus,
  Right,
} from '../../models/clearance.ts'

export const questionText = {
  recording_holder: 'Who holds the recording?',
  recording_conflict: 'Which recording entry is correct?',
  composition_holder: 'Who represents the composition?',
  composition_conflict: 'Which composition entry is correct?',
  directory_unavailable: 'What does the directory say once it responds?',
  permission: 'Will the rights holders give permission for this use?',
} as const

export type QuestionCode = keyof typeof questionText

export function entriesFor(evidence: EvidenceItem[], right: Right) {
  return evidence.filter(
    (item) => item.kind === 'rights-record' && item.right === right,
  )
}

/** The strongest status the register entries can support. */
export function supportedStatus(
  evidence: EvidenceItem[],
  right: Right,
): FindingStatus {
  const holders = new Set(
    entriesFor(evidence, right)
      .filter((item) => item.verified && item.holder)
      .map((item) => item.holder),
  )
  if (holders.size === 0) return 'unresolved'
  return holders.size === 1 ? 'confirmed' : 'conflicting'
}

/** Questions that must stay visible, whatever the response says. */
export function requiredQuestions(
  evidence: EvidenceItem[],
  lookup: LookupStatus,
): QuestionCode[] {
  const questions: QuestionCode[] = []
  for (const right of ['recording', 'composition'] as const) {
    const status = supportedStatus(evidence, right)
    if (status === 'unresolved') questions.push(`${right}_holder`)
    if (status === 'conflicting') questions.push(`${right}_conflict`)
  }
  if (lookup === 'unavailable') questions.push('directory_unavailable')
  questions.push('permission')
  return questions
}
