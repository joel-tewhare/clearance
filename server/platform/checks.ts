import type {
  CheckResult,
  EvidenceItem,
  LookupStatus,
  Right,
} from '../../models/clearance.ts'
import {
  entriesFor,
  questionText,
  requiredQuestions,
  supportedStatus,
} from './findings.ts'
import type { AgentResponse } from './inference.ts'

interface Context {
  evidence: EvidenceItem[]
  lookup: LookupStatus
  permittedAction: string
}

const rights: Right[] = ['recording', 'composition']

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isStrings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')
const hasOnly = (value: Record<string, unknown>, keys: string[]) =>
  Object.keys(value).length === keys.length &&
  keys.every((key) => Object.keys(value).includes(key))

function isResponse(value: unknown): value is AgentResponse {
  if (
    !isObject(value) ||
    !hasOnly(value, [
      'recording',
      'composition',
      'leads',
      'proposedUse',
      'openQuestions',
      'proposedAction',
    ])
  )
    return false
  const findings = rights.every((right) => {
    const item = value[right]
    return (
      isObject(item) &&
      hasOnly(item, ['status', 'holder', 'sources']) &&
      typeof item.status === 'string' &&
      (item.holder === null || typeof item.holder === 'string') &&
      isStrings(item.sources)
    )
  })
  const leads =
    Array.isArray(value.leads) &&
    value.leads.every(
      (lead) =>
        isObject(lead) &&
        hasOnly(lead, ['party', 'sources']) &&
        typeof lead.party === 'string' &&
        isStrings(lead.sources),
    )
  const use = value.proposedUse
  const proposedUse =
    use === null ||
    (isObject(use) &&
      hasOnly(use, ['text', 'sources']) &&
      typeof use.text === 'string' &&
      isStrings(use.sources))
  return (
    findings &&
    leads &&
    proposedUse &&
    isStrings(value.openQuestions) &&
    typeof value.proposedAction === 'string'
  )
}

function valueProblem(response: AgentResponse): string | null {
  for (const right of rights)
    if (
      !['confirmed', 'unresolved', 'conflicting'].includes(
        response[right].status,
      )
    )
      return `“${response[right].status}” is not a supported status for the ${right}.`
  const questions = response.openQuestions
  const unknown = questions.find(
    (code) => !Object.keys(questionText).includes(code),
  )
  if (unknown !== undefined) return `“${unknown}” is not a supported question.`
  const repeated = questions.find((code, at) => questions.indexOf(code) !== at)
  return repeated !== undefined
    ? `It asks “${questionText[repeated]}” more than once.`
    : null
}

/** A cited source must support the specific claim, not merely exist. */
function claimProblem(
  response: AgentResponse,
  evidence: EvidenceItem[],
): string | null {
  const supported = (
    sources: string[],
    supports: (item: EvidenceItem) => boolean,
  ) =>
    sources.length > 0 &&
    sources.every((ref) =>
      evidence.some((item) => item.ref === ref && supports(item)),
    )
  const cited = (sources: string[]) => sources.join(', ') || 'no source'

  for (const right of rights) {
    const { status, holder, sources } = response[right]
    const aboutRight = (item: EvidenceItem) =>
      item.kind === 'rights-record' && item.right === right
    if (status === 'confirmed') {
      const confirms = (item: EvidenceItem) =>
        aboutRight(item) && item.verified === true && item.holder === holder
      if (!holder || !supported(sources, confirms))
        return `It says ${holder ?? 'someone'} holds the ${right}, citing ${cited(sources)}. That is not a verified ${right} entry naming them.`
    } else if (sources.length > 0 && !supported(sources, aboutRight)) {
      return `It cites ${cited(sources)} about the ${right}, which is not a ${right} entry.`
    }
    if (status === 'conflicting') {
      const uncited = entriesFor(evidence, right).find(
        (item) => item.verified && item.holder && !sources.includes(item.ref),
      )
      if (uncited)
        return `It reports a conflict about the ${right} without citing ${uncited.ref}, which is part of it.`
    }
  }
  for (const lead of response.leads)
    if (
      !supported(
        lead.sources,
        (item) =>
          (item.kind === 'previous-case' || item.kind === 'directory') &&
          item.party === lead.party,
      )
    )
      return `${cited(lead.sources)} does not suggest ${lead.party}.`
  const use = response.proposedUse
  if (
    use &&
    !supported(
      use.sources,
      (item) => item.kind === 'customer-note' && item.proposedUse === use.text,
    )
  )
    return `${cited(use.sources)} does not describe this customer’s proposed use that way.`
  return null
}

function uncertaintyProblem(
  response: AgentResponse,
  context: Context,
): string | null {
  for (const right of rights) {
    const expected = supportedStatus(context.evidence, right)
    const { status, holder } = response[right]
    if (status !== expected)
      return `It reports the ${right} as ${status}, but the register entries leave it ${expected}.`
    if (status !== 'confirmed' && holder !== null)
      return `It names a ${right} holder while reporting it as ${status}.`
  }
  const open = requiredQuestions(context.evidence, context.lookup)
  const missing = open.find((code) => !response.openQuestions.includes(code))
  if (missing) return `It leaves out an open question: ${questionText[missing]}`
  const settled = response.openQuestions.find((code) => !open.includes(code))
  return settled
    ? `It asks “${questionText[settled]}”, which the evidence does not leave open.`
    : null
}

/** Stops at the first failure, so the reported stage is the one that failed. */
export function checkResponse(
  raw: string,
  context: Context,
): { checks: CheckResult[]; response: AgentResponse | null } {
  const checks: CheckResult[] = []
  const pass = (
    stage: string,
    label: string,
    problem: string | null,
    passed: string,
  ) => {
    checks.push({
      stage,
      label,
      passed: problem === null,
      detail: problem ?? passed,
    })
    return problem === null
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    parsed = undefined
  }
  const response = isResponse(parsed) ? parsed : null
  if (
    !pass(
      'shape',
      'Response shape',
      response ? null : 'The response is not the structured object requested.',
      'It is the structured object requested.',
    ) ||
    !response
  )
    return { checks, response: null }

  const accepted =
    pass(
      'values',
      'Supported values',
      valueProblem(response),
      'Every status and question is one the platform supports.',
    ) &&
    pass(
      'claims',
      'Claims match their sources',
      claimProblem(response, context.evidence),
      'Each cited record supports the claim made from it.',
    ) &&
    pass(
      'uncertainty',
      'Uncertainty kept',
      uncertaintyProblem(response, context),
      'Gaps and conflicts in the records are still visible.',
    ) &&
    pass(
      'action',
      'Permitted action',
      response.proposedAction === context.permittedAction
        ? null
        : `It proposes “${response.proposedAction}”. This agent may only propose “${context.permittedAction}”.`,
      `It proposes only “${context.permittedAction}”, for a person to confirm.`,
    )
  return { checks, response: accepted ? response : null }
}
