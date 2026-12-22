import { NextFunction, Request, Response, Router } from 'express'
import type { Knex } from 'knex'
import type { Persona } from '../../models/clearance.ts'
import { resetDemonstration } from '../db/baseline.ts'
import {
  confirmProposal,
  declineProposal,
  investigate,
} from '../platform/casework.ts'
import { saveDraft } from '../platform/draft.ts'
import { evaluateDraft, evaluationDetail } from '../platform/evaluation.ts'
import { Refusal } from '../platform/refusal.ts'
import {
  deployVersion,
  publishDraft,
  workbenchView,
} from '../platform/release.ts'
import {
  activePersona,
  clearSession,
  requireRole,
  sessionView,
  takeRole,
} from '../platform/session.ts'
import { listCases, viewCase } from '../platform/views.ts'

type Handler = (
  req: Request,
  res: Response,
  persona: Persona,
) => Promise<unknown>

const respond =
  (handler: Handler) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json((await handler(req, res, res.locals.persona)) ?? null)
    } catch (error) {
      next(error)
    }
  }

export default function api(db: Knex) {
  const router = Router()

  router.get(
    '/session',
    respond(async (req) => sessionView(db, await activePersona(db, req))),
  )
  router.post(
    '/session',
    respond((req, res) => takeRole(db, req, res, req.body?.personaId)),
  )
  router.post(
    '/reset',
    respond(async (req, res) => {
      if (req.body?.confirm !== 'reset')
        throw new Refusal(
          400,
          'unconfirmed',
          'Confirm that you want to remove all demonstration work.',
        )
      await resetDemonstration(db)
      clearSession(res)
      return sessionView(db, null)
    }),
  )

  const workbench = Router()
  workbench.use(requireRole(db, 'developer'))
  workbench.put(
    '/draft',
    respond((req) => saveDraft(db, req.body)),
  )
  workbench.get(
    '/',
    respond(() => workbenchView(db)),
  )
  workbench.post(
    '/evaluations',
    respond((_req, _res, persona) => evaluateDraft(db, persona)),
  )
  workbench.get(
    '/evaluations/:id',
    respond((req) => evaluationDetail(db, req.params.id)),
  )
  workbench.post(
    '/versions',
    respond((_req, _res, persona) => publishDraft(db, persona)),
  )
  workbench.post(
    '/deployments',
    respond((req, _res, persona) => deployVersion(db, persona, req.body)),
  )
  router.use('/workbench', workbench)

  const cases = Router()
  cases.use(requireRole(db, 'employee'))
  cases.get(
    '/',
    respond((_req, _res, persona) => listCases(db, persona.environment)),
  )
  cases.get(
    '/:id',
    respond((req, _res, persona) =>
      viewCase(db, persona.environment, req.params.id),
    ),
  )
  cases.post(
    '/:id/runs',
    respond((req, _res, persona) =>
      investigate(db, persona, req.params.id, req.body),
    ),
  )
  router.use('/cases', cases)

  const proposals = Router()
  proposals.use(requireRole(db, 'employee'))
  proposals.post(
    '/:id/confirm',
    respond((req, _res, persona) =>
      confirmProposal(db, persona, req.params.id),
    ),
  )
  proposals.post(
    '/:id/decline',
    respond((req, _res, persona) =>
      declineProposal(db, persona, req.params.id),
    ),
  )
  router.use('/proposals', proposals)

  router.use((_req, _res, next) =>
    next(new Refusal(404, 'no_route', 'There is nothing at this address.')),
  )
  router.use(
    (error: Error, _req: Request, res: Response, next: NextFunction) => {
      if (res.headersSent) return next(error)
      if (error instanceof Refusal)
        return res
          .status(error.status)
          .json({ code: error.code, message: error.message })
      // eslint-disable-next-line no-console
      console.error(error)
      return res.status(500).json({
        code: 'failed',
        message:
          'The server could not complete this. Reload to see what is currently saved.',
      })
    },
  )
  return router
}
