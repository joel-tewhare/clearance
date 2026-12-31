// Shapes shared by the server and client. The server owns every value here.

export type Environment = 'development' | 'production'
export type Role = 'developer' | 'employee'
export type SupplementarySource = 'previous-cases' | 'customer-notes'
export type Handoff = 'research-task' | 'specialist-brief'
export type Right = 'recording' | 'composition'
export type FindingStatus = 'confirmed' | 'unresolved' | 'conflicting'
export type LookupStatus = 'match' | 'no_match' | 'unavailable' | 'not_needed'

export interface Persona {
  id: string
  name: string
  title: string
  role: Role
  environment: Environment
}

export interface SessionView {
  company: string
  persona: Persona | null
  personas: Persona[]
  /** Changes when the demonstration is reset. */
  demonstration: string
}

export interface EvidenceItem {
  ref: string
  kind:
    | 'rights-record'
    | 'guidance'
    | 'previous-case'
    | 'customer-note'
    | 'directory'
  title: string
  detail: string
  right?: Right
  holder?: string | null
  verified?: boolean
  party?: string | null
  proposedUse?: string | null
}

export interface Finding {
  right: Right
  status: FindingStatus
  holder: string | null
  sources: string[]
}

export interface Lead {
  party: string
  sources: string[]
}

export interface CheckResult {
  stage: string
  label: string
  passed: boolean
  detail: string
}

export interface LookupResult {
  status: LookupStatus
  detail: string
}

export interface HandoffContent {
  title: string
  recording: Finding
  composition: Finding
  leads: Lead[]
  proposedUse: { text: string; sources: string[] } | null
  openQuestions: string[]
  lookup: LookupResult
}

export type RunOutcome =
  'proposed' | 'no_gap' | 'clarify' | 'refused' | 'rejected' | 'blocked'

export type ProposalStatus = 'pending' | 'confirmed' | 'declined' | 'stale'

export interface ProposalView {
  id: string
  kind: Handoff
  status: ProposalStatus
  content: HandoffContent
}

export interface RunView {
  id: string
  outcome: RunOutcome
  code: string
  stage: string
  message: string
  agentName: string
  agentVersion: string
  enquiry: string
  findings: Finding[]
  leads: Lead[]
  evidence: EvidenceItem[]
  lookup: LookupResult | null
  checks: CheckResult[]
  createdAt: string
  proposal: ProposalView | null
}

export interface InferenceTask {
  instructions: string
  task: string
  subject: { title: string; artist: string }
  evidence: EvidenceItem[]
  lookup: LookupResult
  expectedOutput: Record<string, string>
}

export interface RunTrace extends RunView {
  request: InferenceTask | null
  response: string | null
}

export interface CuratedText {
  id: string
  revision: number
  title: string
  body: string
}

export interface Option<T extends string> {
  id: T
  title: string
  description: string
}

export interface DraftChoices {
  name: string
  supplementarySource: SupplementarySource
  handoff: Handoff
}

export interface DraftView extends DraftChoices {
  fingerprint: string
  compatibility: CheckResult[]
  release: {
    eligible: boolean
    reason: string
    publishedVersion: number | null
  }
}

export interface EvaluationSummary extends DraftChoices {
  id: string
  fingerprint: string
  current: boolean
  /** False once any example, enquiry or expectation has changed since. */
  requirementsCurrent: boolean
  passed: number
  total: number
  createdAt: string
}

export interface Comparison {
  label: string
  expected: string
  observed: string
  passed: boolean
}

export interface ExampleResult {
  exampleId: string
  title: string
  expectation: string
  passed: boolean
  comparisons: Comparison[]
  trace: RunTrace
}

export interface EvaluationDetail extends EvaluationSummary {
  results: ExampleResult[]
}

export interface VersionView extends DraftChoices {
  id: string
  number: number
  fingerprint: string
  publishedAt: string
  installed: boolean
}

export interface InstallationView extends DraftChoices {
  id: string
  slot: 'default' | 'visitor'
  versionLabel: string
  fingerprint: string
  installedAt: string
}

export interface DeploymentView {
  id: string
  versionNumber: number
  outcome: 'installed' | 'blocked'
  rehearsal: boolean
  checks: CheckResult[]
  createdAt: string
}

export interface WorkbenchView {
  need: { title: string; requester: string; detail: string }
  supplementarySources: Option<SupplementarySource>[]
  handoffs: Option<Handoff>[]
  commonSources: string[]
  instructions: CuratedText
  prompt: CuratedText
  workflows: (CuratedText & { handoff: Handoff })[]
  examples: { id: string; title: string; expectation: string }[]
  draft: DraftView | null
  evaluations: EvaluationSummary[]
  versions: VersionView[]
  installations: InstallationView[]
  deployments: DeploymentView[]
}

export interface CaseSummary {
  id: string
  customer: string
  title: string
  artist: string
  savedWork: number
}

export interface SavedHandoff {
  id: string
  reference: string
  kind: Handoff
  content: HandoffContent
  agentName: string
  agentVersion: string
  runId: string
  createdBy: string
  createdAt: string
}

export interface HistoryEvent {
  id: string
  summary: string
  createdAt: string
}

export interface CaseView {
  id: string
  customer: string
  title: string
  artist: string
  enquiry: string
  receivedAt: string
  agents: InstallationView[]
  runs: RunView[]
  savedWork: SavedHandoff[]
  history: HistoryEvent[]
}

export interface ConfirmationView {
  handoff: SavedHandoff
  repeated: boolean
}
