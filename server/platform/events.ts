import { randomUUID } from 'node:crypto'
import type { Knex } from 'knex'
import type { Environment } from '../../models/clearance.ts'

/** Evidence that something was attempted. Never a substitute for saved work. */
export async function recordEvent(
  db: Knex,
  event: {
    environment: Environment
    personaId: string
    kind: string
    summary: string
    caseId?: string
  },
) {
  await db('events').insert({
    id: randomUUID(),
    environment: event.environment,
    persona_id: event.personaId,
    case_id: event.caseId ?? null,
    kind: event.kind,
    summary: event.summary,
    created_at: new Date().toISOString(),
  })
}
