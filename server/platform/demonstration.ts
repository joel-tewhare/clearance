import type { Knex } from 'knex'
import type { Persona } from '../../models/clearance.ts'
import { Refusal } from './refusal.ts'

/** Who is acting, in which demonstration, and through which session. */
export interface Actor extends Persona {
  demonstrationId: string
  sessionId: string
}

export const RESET = 'demonstration_reset'

/**
 * The only way an interactive operation commits. Inside the transaction that
 * writes, it checks that the demonstration is still current and the requesting
 * session is still active with the same role. Authority is not assumed to
 * survive from the moment the request arrived.
 */
export async function inDemonstration<T>(
  db: Knex,
  actor: Actor,
  work: (trx: Knex.Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (trx) => {
    const current = await trx('demonstration').first()
    if (current?.id !== actor.demonstrationId)
      throw new Refusal(
        409,
        RESET,
        'The demonstration was reset while this was in progress, so its result was discarded.',
      )
    const session = await trx('sessions')
      .join('personas', 'personas.id', 'sessions.persona_id')
      .where('sessions.id', actor.sessionId)
      .first('personas.role')
    if (session?.role !== actor.role)
      throw new Refusal(
        401,
        'session_ended',
        'Your session ended while this was in progress, so nothing was changed. Choose who you are acting as and try again.',
      )
    return work(trx)
  })
}
