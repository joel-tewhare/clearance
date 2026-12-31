import { createHash } from 'node:crypto'
import type { Knex } from 'knex'
import type {
  CheckResult,
  DraftChoices,
  Environment,
  Handoff,
} from '../../models/clearance.ts'
import { Refusal } from './refusal.ts'

interface Pin {
  id: string
  revision: number
}

/** Everything that determines how an agent behaves. References, never records. */
export interface AgentDefinition extends DraftChoices {
  sources: string[]
  operation: string
  instructions: Pin
  prompt: Pin
  workflow: Pin
}

export interface LoadedDefinition {
  definition: AgentDefinition
  instructions: string
  prompt: string
  workflow: { action: string; purpose: string; handoff: Handoff }
}

const workflowFor: Record<Handoff, string> = {
  'research-task': 'create-research-task',
  'specialist-brief': 'prepare-specialist-brief',
}

export function hashOf(value: unknown): string {
  return createHash('sha256').update(canonical(value)).digest('hex')
}

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1))
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

export function parseChoices(input: unknown): DraftChoices {
  const { name, supplementarySource, handoff } = (input ?? {}) as Record<
    string,
    unknown
  >
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 60)
    throw new Refusal(
      400,
      'invalid_name',
      'Give the agent a name of up to 60 characters.',
    )
  if (
    supplementarySource !== 'previous-cases' &&
    supplementarySource !== 'customer-notes'
  )
    throw new Refusal(
      400,
      'unsupported_source',
      'Choose one of the listed evidence sources.',
    )
  if (handoff !== 'research-task' && handoff !== 'specialist-brief')
    throw new Refusal(
      400,
      'unsupported_handoff',
      'Choose one of the listed kinds of work.',
    )
  return { name: name.trim(), supplementarySource, handoff }
}

/** Pins the choices to the instruction, prompt and workflow revisions in force. */
export async function resolveDefinition(
  db: Knex,
  choices: DraftChoices,
): Promise<AgentDefinition> {
  const pin = async (id: string): Promise<Pin> => {
    const row = await db('catalogue').where({ id, current: true }).first()
    if (!row)
      throw new Refusal(409, 'missing_resource', `${id} is not available.`)
    return { id, revision: row.revision }
  }
  return {
    ...choices,
    sources: [
      'rights-register',
      'clearance-procedure',
      choices.supplementarySource,
    ],
    operation: 'rights-holder-lookup',
    instructions: await pin('rights-agent-instructions'),
    prompt: await pin('assess-sample-enquiry'),
    workflow: await pin(workflowFor[choices.handoff]),
  }
}

const revisionGone = ({ id, revision }: Pin) =>
  `${id} revision ${revision} is no longer available.`

/**
 * Reads what a definition refers to, whether or not it may still be used, so
 * history and fingerprints survive a withdrawal. checkReadiness decides use.
 */
export async function loadDefinition(
  db: Knex,
  definition: AgentDefinition,
): Promise<LoadedDefinition> {
  const load = async (pin: Pin) => {
    const { id, revision } = pin
    const row = await db('catalogue').where({ id, revision }).first()
    if (!row) throw new Refusal(409, 'missing_revision', revisionGone(pin))
    return row
  }
  const instructions = await load(definition.instructions)
  const prompt = await load(definition.prompt)
  const workflow = await load(definition.workflow)
  return {
    definition,
    instructions: instructions.body,
    prompt: prompt.body,
    workflow: {
      action: workflow.id,
      purpose: workflow.body,
      handoff: JSON.parse(workflow.content).handoff,
    },
  }
}

/** Covers the referenced text as well as the references, so neither can drift. */
export function fingerprintOf(loaded: LoadedDefinition): string {
  return hashOf(loaded)
}

export async function isAllowed(
  db: Knex,
  environment: Environment,
  resourceId: string,
): Promise<boolean> {
  const policy = await db('environment_policies')
    .where({ environment, resource_id: resourceId })
    .first()
  return Boolean(policy?.allowed)
}

/** The only way to obtain a connection: by operation, in one environment. */
export async function connectionFor(
  db: Knex,
  environment: Environment,
  operation: string,
): Promise<{ id: string; endpoint: string } | null> {
  const row = await db('connections')
    .where({ environment, operation, available: true })
    .first()
  return row ? { id: row.id, endpoint: row.endpoint } : null
}

/** Whether a definition can run in an environment now. Says nothing of quality. */
export async function checkReadiness(
  db: Knex,
  definition: AgentDefinition,
  environment: Environment,
  options: { withoutConnection?: boolean } = {},
): Promise<CheckResult[]> {
  const place = environment === 'development' ? 'Development' : 'Production'
  const checks: CheckResult[] = []

  const { instructions, prompt, workflow } = definition
  let gone: Pin | null = null
  for (const pin of [instructions, prompt, workflow]) {
    const { id, revision } = pin
    const row = await db('catalogue').where({ id, revision }).first()
    // An older revision still on offer does not stand in for a withdrawn one.
    const offered = await db('catalogue')
      .where({ id, current: true, available: true })
      .first()
    if (!row?.available || !offered) gone = gone ?? pin
  }
  checks.push({
    stage: 'revisions',
    label: 'Instructions, prompt and workflow',
    passed: gone === null,
    detail: gone
      ? revisionGone(gone)
      : 'The exact revisions this definition uses are available.',
  })

  const blockedSources: string[] = []
  for (const id of definition.sources) {
    const available = await db('catalogue')
      .where({ id, kind: 'source', current: true, available: true })
      .first()
    if (!available || !(await isAllowed(db, environment, id)))
      blockedSources.push(id)
  }
  checks.push({
    stage: 'sources',
    label: 'Evidence sources',
    passed: blockedSources.length === 0,
    detail:
      blockedSources.length === 0
        ? `${place} permits every source it consults.`
        : `${place} does not permit: ${blockedSources.join(', ')}.`,
  })

  const actionAllowed = await isAllowed(db, environment, definition.workflow.id)
  checks.push({
    stage: 'action',
    label: 'Work it prepares',
    passed: actionAllowed,
    detail: actionAllowed
      ? `${place} permits this workflow.`
      : `${place} does not permit ${definition.workflow.id}.`,
  })

  // Permission, the operation and its connection are separate questions.
  const lookupAllowed = await isAllowed(db, environment, definition.operation)
  checks.push({
    stage: 'permission',
    label: 'Directory permission',
    passed: lookupAllowed,
    detail: lookupAllowed
      ? `${place} permits the rights-holder lookup.`
      : `${place} does not permit the rights-holder lookup.`,
  })
  const offered = await db('catalogue')
    .where({
      id: definition.operation,
      kind: 'operation',
      current: true,
      available: true,
    })
    .first()
  checks.push({
    stage: 'operation',
    label: 'Directory operation',
    passed: Boolean(offered),
    detail: offered
      ? 'The company offers the rights-holder lookup.'
      : 'The rights-holder lookup is not currently available from the company catalogue.',
  })
  const connection = options.withoutConnection
    ? null
    : await connectionFor(db, environment, definition.operation)
  checks.push({
    stage: 'connection',
    label: 'Directory connection',
    passed: connection !== null,
    detail: options.withoutConnection
      ? `Simulated for this rehearsal: ${place} was treated as having no connection. Its real one is untouched.`
      : connection
        ? `${place} has its own connection, ${connection.id}.`
        : `${place} has no available connection for the rights-holder lookup.`,
  })
  return checks
}
