import { randomUUID } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import type { Knex } from 'knex'
import type { Persona, Role, SessionView } from '../../models/clearance.ts'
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

export async function activePersona(
  db: Knex,
  req: Request,
): Promise<Persona | null> {
  const id = sessionId(req)
  if (!id) return null
  const persona = await db('sessions')
    .join('personas', 'personas.id', 'sessions.persona_id')
    .where('sessions.id', id)
    .first('personas.*')
  return persona ?? null
}

export async function sessionView(
  db: Knex,
  persona: Persona | null,
): Promise<SessionView> {
  return {
    company: 'Clearance Music Services',
    persona,
    personas: await db('personas').orderBy('role'),
  }
}

/** Models taking a role, not proving identity. The old session stops working. */
export async function takeRole(
  db: Knex,
  req: Request,
  res: Response,
  personaId: unknown,
): Promise<SessionView> {
  const persona =
    typeof personaId === 'string'
      ? await db('personas').where({ id: personaId }).first()
      : null
  if (!persona)
    throw new Refusal(400, 'unknown_persona', 'Choose one of the listed roles.')
  const id = randomUUID()
  await db.transaction(async (trx) => {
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
  return sessionView(db, persona)
}

export function clearSession(res: Response) {
  res.clearCookie(COOKIE, { path: '/' })
}

/** Role decides the environment. No request can name one. */
export function requireRole(db: Knex, role: Role) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const persona = await activePersona(db, req)
      if (!persona)
        throw new Refusal(
          401,
          'no_role',
          'Choose who you are acting as before continuing.',
        )
      if (persona.role !== role) {
        await recordEvent(db, {
          environment: persona.environment,
          personaId: persona.id,
          kind: 'denied',
          summary: `${persona.name} was refused ${req.method} ${req.baseUrl}`,
        })
        throw new Refusal(
          403,
          'not_permitted',
          `${persona.name} is not permitted to do this. Your active role may have changed in another tab.`,
        )
      }
      res.locals.persona = persona
      next()
    } catch (error) {
      next(error)
    }
  }
}
