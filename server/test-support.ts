import knex, { Knex } from 'knex'
import request from 'supertest'
import { prepareDatabase } from './db/baseline.ts'
import config from './db/knexfile.js'
import createServer from './server.ts'

/** Never opens the visitor's demonstration store. */
export async function openStore(filename = ':memory:') {
  const db = knex({ ...config.test, connection: { filename } })
  await prepareDatabase(db)
  return db
}

export async function actAs(db: Knex, personaId: string) {
  const agent = request.agent(createServer(db))
  await agent.post('/api/v1/session').send({ personaId }).expect(200)
  return agent
}

export const asDeveloper = (db: Knex) => actAs(db, 'priya-raman')
export const asEmployee = (db: Knex) => actAs(db, 'tomas-reid')

export const countOf = async (db: Knex, table: string) =>
  Number((await db(table).count({ n: '*' }).first())?.n)
