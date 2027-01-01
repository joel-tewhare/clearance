import type {
  CaseSummary,
  CaseView,
  ConfirmationView,
  DeploymentView,
  DraftChoices,
  EvaluationDetail,
  RunView,
  SessionView,
  VersionView,
  WorkbenchView,
} from '../../models/clearance.ts'

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

/**
 * True only if the server answered that it would not do this. After a lost
 * reply or a server fault, the change may or may not have been saved.
 */
export const wasRefused = (error: Error) =>
  error instanceof ApiError && error.status < 500

const noReply = () => {
  throw new Error(
    'No complete reply came back from the server. Check that it is running, then reload to see what is saved.',
  )
}

async function call<T>(
  method: 'GET' | 'POST' | 'PUT',
  path: string,
  body?: object,
): Promise<T> {
  const response = await fetch(`/api/v1${path}`, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  }).catch(noReply)
  if (response.ok) return response.json().catch(noReply)
  const result = await response.json().catch(() => null)
  throw new ApiError(
    response.status,
    result?.message ?? 'The server could not complete this.',
  )
}

const id = encodeURIComponent

export const getSession = () => call<SessionView>('GET', '/session')
export const takeRole = (personaId: string) =>
  call<SessionView>('POST', '/session', { personaId })
export const resetDemonstration = () =>
  call<SessionView>('POST', '/reset', { confirm: 'reset' })

export const getCases = () => call<CaseSummary[]>('GET', '/cases')
export const getCase = (caseId: string) =>
  call<CaseView>('GET', `/cases/${id(caseId)}`)
export const investigate = ({
  caseId,
  ...input
}: {
  caseId: string
  installationId: string
  enquiry: string
}) => call<RunView>('POST', `/cases/${id(caseId)}/runs`, input)
export const confirmProposal = (proposalId: string) =>
  call<ConfirmationView>('POST', `/proposals/${id(proposalId)}/confirm`)
export const declineProposal = (proposalId: string) =>
  call<null>('POST', `/proposals/${id(proposalId)}/decline`)

export const getWorkbench = () => call<WorkbenchView>('GET', '/workbench')
export const saveDraft = (choices: DraftChoices) =>
  call<null>('PUT', '/workbench/draft', choices)
export const evaluateDraft = () =>
  call<EvaluationDetail>('POST', '/workbench/evaluations')
export const getEvaluation = (evaluationId: string) =>
  call<EvaluationDetail>('GET', `/workbench/evaluations/${id(evaluationId)}`)
export const publishDraft = () =>
  call<VersionView>('POST', '/workbench/versions')
export const deploy = (input: { versionId: string; rehearsal: boolean }) =>
  call<DeploymentView>('POST', '/workbench/deployments', input)
