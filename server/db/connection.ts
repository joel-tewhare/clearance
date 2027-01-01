import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import knex from 'knex'
import config from './knexfile.js'

type Mode = 'development' | 'production' | 'test'
const mode = (process.env.NODE_ENV as Mode) || 'development'
const settings = config[mode]

if (settings.connection.filename !== ':memory:')
  mkdirSync(dirname(settings.connection.filename), { recursive: true })

export default knex(settings)
