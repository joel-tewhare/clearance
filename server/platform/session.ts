import { randomUUID } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import type { Knex } from 'knex'
import type { Role, SessionView } from '../../models/clearance.ts'
import { RESET, type Actor } from './demonstration.ts'
import { inDemonstration } from './demonstration.ts'
import { recordEvent } from './events.ts'
import { Refusal } from './refusal.ts'

const COOKIE = 'clearance_session'

function sessionId(req: Request): string | null {
  const pair = (req.headers.cookie ?? '')
    .split(';')
    .map((part) => part.trim().split('='))
    .find(([name]) => name === COOKIE)
  return pair?.[1] ?? null
}

/** One query, so the role and the demonstration it belongs to always agree. */
export async function activeActor(
  db: Knex,
  req: Request,
): Promise<Actor | null> {
  const id = sessionId(req)
  if (!id) return null
  const actor = await db('sessions')
    .join('personas', 'personas.id', 'sessions.persona_id')
    .joinRaw('cross join demonstration')
    .where('sessions.id', id)
    .first(
      'personas.*',
      'demonstration.id as demonstrationId',
      'sessions.id as sessionId',
    )
  return actor ?? null
}

export async function sessionView(
  db: Knex,
  personaId: string | null,
): Promise<SessionView> {
  const personas = await db('personas').orderBy('role')
  const demonstration = (await db('demonstration').first())?.id ?? ''
  return {
    company: 'Clearance Music Services',
    persona: personas.find((persona) => persona.id === personaId) ?? null,
    personas,
    demonstration,
  }
}

/**
 * Models taking a role, not proving identity. The old session stops working.
 * The new session is created only in the demonstration the request began in.
 */
export async function takeRole(
  db: Knex,
  req: Request,
  res: Response,
  personaId: unknown,
): Promise<SessionView> {
  // Read before anything else, so a reset from here on is detected.
  const demonstrationId = (await db('demonstration').first())?.id
  const persona =
    typeof personaId === 'string'
      ? await db('personas').where({ id: personaId }).first()
      : null
  if (!persona)
    throw new Refusal(400, 'unknown_persona', 'Choose one of the listed roles.')
  const id = randomUUID()
  // Choosing a role needs no session, but must not outlive a reset.
  await db.transaction(async (trx) => {
    if ((await trx('demonstration').first())?.id !== demonstrationId)
      throw new Refusal(
        409,
        RESET,
        'The demonstration was reset while this was in progress. Choose again.',
      )
    await trx('sessions')
      .where({ id: sessionId(req) ?? '' })
      .del()
    await trx('sessions').insert({
      id,
      persona_id: persona.id,
      created_at: new Date().toISOString(),
    })
  })
  res.cookie(COOKIE, id, { httpOnly: true, sameSite: 'strict', path: '/' })
  return sessionView(db, persona.id)
}

export function clearSession(res: Response) {
  res.clearCookie(COOKIE, { path: '/' })
}

/** Role decides the environment. No request can name one. */
export function requireRole(db: Knex, role: Role) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const actor = await activeActor(db, req)
      if (!actor)
        throw new Refusal(
          401,
          'no_role',
          'Choose who you are acting as before continuing.',
        )
      if (actor.role !== role) {
        await inDemonstration(db, actor, (trx) =>
          recordEvent(trx, {
            environment: actor.environment,
            personaId: actor.id,
            kind: 'denied',
            summary: `${actor.name} was refused ${req.method} ${req.baseUrl}`,
          }),
        )
        throw new Refusal(
          403,
          'not_permitted',
          `${actor.name} is not permitted to do this. Your active role may have changed in another tab.`,
        )
      }
      res.locals.actor = actor
      next()
    } catch (error) {
      next(error)
    }
  }
}
