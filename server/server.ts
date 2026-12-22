import express from 'express'
import * as Path from 'node:path'
import type { Knex } from 'knex'
import api from './routes/api.ts'

export default function createServer(db: Knex) {
  const server = express()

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
