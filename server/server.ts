import express from 'express'
import type { Server } from 'node:http'
import * as Path from 'node:path'
import type { Knex } from 'knex'
import api from './routes/api.ts'

const thisComputer = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i

export default function createServer(db: Knex) {
  const server = express()

  // Another site can point its own name at this address. Refuse that name.
  server.use((req, res, next) => {
    if (thisComputer.test(req.headers.host ?? '')) return next()
    return res.status(403).json({
      code: 'not_local',
      message: 'Clearance only answers requests addressed to this computer.',
    })
  })

  server.use(express.json({ limit: '20kb' }))
  server.use('/api/v1', api(db))

  if (process.env.NODE_ENV === 'production') {
    server.use(express.static(Path.resolve('public')))
    server.use('/assets', express.static(Path.resolve('./dist/assets')))
    server.get('*', (req, res) => {
      res.sendFile(Path.resolve('./dist/index.html'))
    })
  }

  return server
}

/** Roles are chosen, not verified, so only this computer may connect. */
export function listenLocally(db: Knex, port: number): Promise<Server> {
  return new Promise((resolve, reject) => {
    const server = createServer(db).listen(port, '127.0.0.1', () =>
      resolve(server),
    )
    server.on('error', reject)
  })
}
