import type { Knex } from 'knex'
import type {
  CaseSummary,
  CaseView,
  CuratedText,
  DeploymentView,
  DraftChoices,
  Environment,
  EvaluationSummary,
  InstallationView,
  ProposalView,
  RunTrace,
  RunView,
  SavedHandoff,
  VersionView,
} from '../../models/clearance.ts'
import { contractOf } from './evaluation.ts'
import { findCase } from './evidence.ts'

const newestFirst = 'rowid desc'

export function choicesOf(definition: string): DraftChoices {
  const { name, supplementarySource, handoff } = JSON.parse(definition)
  return { name, supplementarySource, handoff }
}

export async function installationsIn(
  db: Knex,
  environment: Environment,
): Promise<InstallationView[]> {
  const rows = await db('installations')
    .where({ environment, active: true })
    .orderBy('slot')
  return rows.map((row) => ({
    ...choicesOf(row.definition),
    id: row.id,
    slot: row.slot,
    versionLabel: row.version_label,
    fingerprint: row.fingerprint,
    installedAt: row.installed_at,
  }))
}

export async function listCases(
  db: Knex,
  environment: Environment,
): Promise<CaseSummary[]> {
  const rows = await db('cases')
    .where({ environment })
    .select(
      'cases.*',
      db('handoffs')
        .count('*')
        .whereRaw('handoffs.case_id = cases.id')
        .as('saved'),
    )
    .orderBy('id')
  return rows.map((row) => ({
    id: row.id,
    customer: row.customer,
    title: row.title,
    artist: row.artist,
    savedWork: Number(row.saved),
  }))
}

export async function savedHandoffs(
  db: Knex,
  where: Record<string, string>,
): Promise<SavedHandoff[]> {
  const rows = await db('handoffs')
    .join('proposals', 'proposals.id', 'handoffs.proposal_id')
    .join('runs', 'runs.id', 'proposals.run_id')
    .join('personas', 'personas.id', 'handoffs.persona_id')
    .where(where)
    .orderByRaw('handoffs.rowid')
    .select(
      'handoffs.*',
      'runs.id as run_id',
      'runs.result',
      'personas.name as created_by',
    )
  return rows.map((row) => {
    const run: RunTrace = JSON.parse(row.result)
    return {
      id: row.id,
      reference: row.reference,
      kind: row.kind,
      content: JSON.parse(row.content),
      agentName: run.agentName,
      agentVersion: run.agentVersion,
      runId: row.run_id,
      createdBy: row.created_by,
      createdAt: row.created_at,
    }
  })
}

/** What an employee sees of a run: results and sources, not the raw exchange. */
export function employeeRunView(
  trace: RunTrace,
  proposal: ProposalView | null,
): RunView {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { request, response, ...view } = trace
  return { ...view, proposal }
}

export async function viewCase(
  db: Knex,
  environment: Environment,
  id: string,
): Promise<CaseView> {
  const kase = await findCase(db, environment, id)
  const runs = await db('runs')
    .leftJoin('proposals', 'proposals.run_id', 'runs.id')
    .where({ 'runs.case_id': id, 'runs.environment': environment })
    .orderByRaw('runs.rowid desc')
    .select(
      'runs.result',
      'proposals.id as proposal_id',
      'proposals.kind',
      'proposals.status',
      'proposals.content',
    )
  const history = await db('events')
    .where({ case_id: id, environment })
    .orderByRaw(newestFirst)
  return {
    id: kase.id,
    customer: kase.customer,
    title: kase.title,
    artist: kase.artist,
    enquiry: kase.enquiry,
    receivedAt: kase.received_at,
    agents: await installationsIn(db, environment),
    runs: runs.map((row) =>
      employeeRunView(
        JSON.parse(row.result),
        row.proposal_id && {
          id: row.proposal_id,
          kind: row.kind,
          status: row.status,
          content: JSON.parse(row.content),
        },
      ),
    ),
    savedWork: await savedHandoffs(db, { 'handoffs.case_id': id }),
    history: history.map((row) => ({
      id: row.id,
      summary: row.summary,
      createdAt: row.created_at,
    })),
  }
}

export async function companyResources(db: Knex) {
  const rows = await db('catalogue').where({ current: true }).orderBy('id')
  const text = (row: CuratedText): CuratedText => ({
    id: row.id,
    revision: row.revision,
    title: row.title,
    body: row.body,
  })
  const ofKind = (kind: string) => rows.filter((row) => row.kind === kind)
  const option = (row: CuratedText) => ({
    title: row.title,
    description: row.body,
  })
  // A resource with no current revision is simply not offered.
  const source = (id: string) => rows.find((row) => row.id === id)
  const offered = (id: string) => {
    const row = source(id)
    return row ? [option(row)] : []
  }
  const curated = (kind: string, id: string) => {
    const row = ofKind(kind)[0]
    return row
      ? text(row)
      : { id, revision: 0, title: 'Not currently offered', body: '' }
  }
  const examples = await db('examples').orderBy('position')
  return {
    need: {
      title: 'Give licensing specialists a brief they can start from',
      requester: 'the licensing team',
      detail:
        'When an enquiry reaches a specialist, they reread the customer’s message, look up the records and work out what is missing. They want the proposed use, the supporting records and the unanswered questions together, without anything uncertain presented as fact.',
    },
    supplementarySources: (['previous-cases', 'customer-notes'] as const)
      .filter((id) => source(id))
      .map((id) => ({ id, ...offered(id)[0] })),
    handoffs: ofKind('workflow').map((row) => ({
      id: JSON.parse(row.content).handoff,
      ...option(row),
    })),
    commonSources: ['rights-register', 'clearance-procedure'].map(
      (id) => source(id)?.title ?? id,
    ),
    instructions: curated('instructions', 'rights-agent-instructions'),
    prompt: curated('prompt', 'assess-sample-enquiry'),
    workflows: ofKind('workflow').map((row) => ({
      ...text(row),
      handoff: JSON.parse(row.content).handoff,
    })),
    examples: examples.map(({ id, title, expectation }) => ({
      id,
      title,
      expectation,
    })),
  }
}

export async function evaluationSummaries(
  db: Knex,
  currentFingerprint: string | null,
): Promise<EvaluationSummary[]> {
  const rows = await db('evaluations').orderByRaw(newestFirst)
  const summaries: EvaluationSummary[] = []
  for (const row of rows) {
    const contract = await contractOf(db, row.definition)
    summaries.push({
      ...choicesOf(row.definition),
      id: row.id,
      fingerprint: row.fingerprint,
      current:
        currentFingerprint !== null && row.fingerprint === currentFingerprint,
      requirementsCurrent: contract !== null && row.requirements === contract,
      passed: row.passed,
      total: row.total,
      createdAt: row.created_at,
    })
  }
  return summaries
}

export async function publishedVersions(db: Knex): Promise<VersionView[]> {
  const active = await db('installations')
    .where({ environment: 'production', slot: 'visitor', active: true })
    .first()
  const rows = await db('versions').orderBy('number', 'desc')
  return rows.map((row) => ({
    ...choicesOf(row.definition),
    id: row.id,
    number: row.number,
    fingerprint: row.fingerprint,
    publishedAt: row.published_at,
    installed: active?.version_id === row.id,
  }))
}

export async function deploymentRecord(db: Knex): Promise<DeploymentView[]> {
  const rows = await db('deployments')
    .join('versions', 'versions.id', 'deployments.version_id')
    .orderByRaw('deployments.rowid desc')
    .select('deployments.*', 'versions.number')
  return rows.map((row) => ({
    id: row.id,
    versionNumber: row.number,
    outcome: row.outcome,
    rehearsal: Boolean(row.rehearsal),
    checks: JSON.parse(row.checks),
    createdAt: row.created_at,
  }))
}
