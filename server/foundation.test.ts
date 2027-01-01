// @vitest-environment node
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Knex } from 'knex'
import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { retrieveEvidence } from './platform/evidence.ts'
import createServer from './server.ts'
import { asDeveloper, asEmployee, countOf, openStore } from './test-support.ts'

let db: Knex
beforeEach(async () => {
  db = await openStore()
})
afterEach(() => db.destroy())

const midnightAvenue = { title: 'Midnight Avenue', artist: 'The Satellites' }
const draft = {
  name: 'Brief Builder',
  supplementarySource: 'customer-notes',
  handoff: 'specialist-brief',
}

describe('identity and role', () => {
  it('refuses requests with no established persona', async () => {
    const server = request(createServer(db))
    await server.get('/api/v1/cases').expect(401)
    await server.put('/api/v1/workbench/draft').send(draft).expect(401)
    expect(await countOf(db, 'drafts')).toBe(0)
  })

  it('keeps employee cases from the developer and records the refusal', async () => {
    const developer = await asDeveloper(db)
    const denied = await developer.get('/api/v1/cases/CASE-1042').expect(403)
    expect(JSON.stringify(denied.body)).not.toContain('Northline')
    expect(await db('events').where({ kind: 'denied' })).toHaveLength(1)
  })

  it('keeps the workbench from the employee', async () => {
    const employee = await asEmployee(db)
    await employee.put('/api/v1/workbench/draft').send(draft).expect(403)
    expect(await countOf(db, 'drafts')).toBe(0)
  })

  it('ends the previous session when the role changes', async () => {
    const visitor = request.agent(createServer(db))
    const first = await visitor
      .post('/api/v1/session')
      .send({ personaId: 'tomas-reid' })
    const oldCookie = first.headers['set-cookie'][0].split(';')[0]
    await visitor.post('/api/v1/session').send({ personaId: 'priya-raman' })
    await request(createServer(db))
      .get('/api/v1/cases')
      .set('Cookie', oldCookie)
      .expect(401)
  })

  it('ignores an environment named by the client', async () => {
    const employee = await asEmployee(db)
    await employee
      .get('/api/v1/cases/DEV-CASE-2?environment=development')
      .expect(404)
  })
})

describe('environment-scoped evidence', () => {
  it('returns different records for the same recording', async () => {
    const read = (environment: 'development' | 'production', id: string) =>
      retrieveEvidence(db, environment, ['rights-register'], midnightAvenue, id)
    const production = await read('production', 'CASE-1042')
    const development = await read('development', 'DEV-CASE-2')
    expect(production.map((item) => item.ref)).toEqual(['COM-2210', 'REC-2210'])
    expect(development.map((item) => item.ref)).toEqual([
      'DEV-COM-2',
      'DEV-REC-2',
    ])
  })

  it('cannot read another environment’s customer notes by case id', async () => {
    expect(
      await retrieveEvidence(
        db,
        'development',
        ['customer-notes'],
        midnightAvenue,
        'CASE-1042',
      ),
    ).toEqual([])
  })

  it('refuses a source the environment does not permit', async () => {
    await db('environment_policies')
      .where({ environment: 'production', resource_id: 'previous-cases' })
      .update({ allowed: false })
    await expect(
      retrieveEvidence(
        db,
        'production',
        ['previous-cases'],
        midnightAvenue,
        'CASE-1042',
      ),
    ).rejects.toMatchObject({ code: 'source_not_permitted' })
  })
})

describe('persistence and reset', () => {
  it('rejects a draft with an unsupported choice', async () => {
    const developer = await asDeveloper(db)
    await developer
      .put('/api/v1/workbench/draft')
      .send({ ...draft, handoff: 'approve-clearance' })
      .expect(400)
    expect(await countOf(db, 'drafts')).toBe(0)
  })

  it('needs confirmation, then restores only the baseline', async () => {
    const developer = await asDeveloper(db)
    await developer.put('/api/v1/workbench/draft').send(draft).expect(200)
    await developer.post('/api/v1/reset').send({}).expect(400)
    expect(await countOf(db, 'drafts')).toBe(1)

    await developer.post('/api/v1/reset').send({ confirm: 'reset' }).expect(200)
    expect(await countOf(db, 'drafts')).toBe(0)
    expect(await countOf(db, 'sessions')).toBe(0)
    expect(await db('installations').pluck('slot')).toEqual(['default'])
    expect(await db('cases').where({ environment: 'production' })).toHaveLength(
      4,
    )
  })

  it('upgrades a store made before demonstrations were identified', async () => {
    const folder = mkdtempSync(join(tmpdir(), 'clearance-'))
    const file = join(folder, 'store.sqlite3')
    const before = await openStore(file)
    const developer = await asDeveloper(before)
    await developer.put('/api/v1/workbench/draft').send(draft).expect(200)
    await before.schema.dropTable('demonstration')
    await before('knex_migrations')
      .where('name', 'like', '%demonstration%')
      .del()
    await before.destroy()

    const after = await openStore(file)
    expect(await countOf(after, 'drafts')).toBe(1)
    const visitor = await asDeveloper(after)
    await visitor.post('/api/v1/workbench/evaluations').expect(200)
    await after.destroy()
    rmSync(folder, { recursive: true })
  })

  it('keeps work and the session across a restart', async () => {
    const folder = mkdtempSync(join(tmpdir(), 'clearance-'))
    const file = join(folder, 'store.sqlite3')
    const before = await openStore(file)
    const developer = await asDeveloper(before)
    await developer.put('/api/v1/workbench/draft').send(draft).expect(200)
    await before.destroy()

    const after = await openStore(file)
    expect(await after('drafts').first()).toMatchObject({
      name: 'Brief Builder',
    })
    expect(await countOf(after, 'personas')).toBe(2)
    expect(await countOf(after, 'sessions')).toBe(1)
    await after.destroy()
    rmSync(folder, { recursive: true })
  })
})
