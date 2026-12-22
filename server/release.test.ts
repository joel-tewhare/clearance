// @vitest-environment node
import type { Knex } from 'knex'
import type { Test } from 'supertest'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type {
  EvaluationDetail,
  Handoff,
  SupplementarySource,
} from '../models/clearance.ts'
import { asDeveloper, asEmployee, countOf, openStore } from './test-support.ts'

type Visitor = Awaited<ReturnType<typeof asDeveloper>>

let db: Knex
let developer: Visitor
beforeEach(async () => {
  db = await openStore()
  developer = await asDeveloper(db)
})
afterEach(() => db.destroy())

const compose = (
  supplementarySource: SupplementarySource,
  handoff: Handoff,
  name = 'Brief Builder',
): Test =>
  developer
    .put('/api/v1/workbench/draft')
    .send({ name, supplementarySource, handoff })
    .expect(200)
const evaluate = async (): Promise<EvaluationDetail> =>
  (await developer.post('/api/v1/workbench/evaluations').expect(200)).body
const publish = () => developer.post('/api/v1/workbench/versions')
const deploy = (versionId: string, rehearsal = false) =>
  developer.post('/api/v1/workbench/deployments').send({ versionId, rehearsal })
const activeInstallations = () =>
  db('installations').where({ active: true }).orderBy('slot')
const failures = (evaluation: EvaluationDetail) =>
  evaluation.results.filter((item) => !item.passed)

async function publishSuitable(name?: string) {
  await compose('customer-notes', 'specialist-brief', name)
  await evaluate()
  return (await publish().expect(200)).body
}

/** A new company revision, as a maintainer would introduce one. */
async function revise(id: string) {
  const row = await db('catalogue').where({ id, current: true }).first()
  await db('catalogue').where({ id }).update({ current: false })
  await db('catalogue').insert({
    ...row,
    revision: row.revision + 1,
    body: `${row.body}\nRevised.`,
  })
}

describe('evaluation', () => {
  it('fails a compatible brief that lacks the proposed use, for that reason only', async () => {
    await compose('previous-cases', 'specialist-brief')
    const view = (await developer.get('/api/v1/workbench').expect(200)).body
    expect(
      view.draft.compatibility.every((c: { passed: boolean }) => c.passed),
    ).toBe(true)

    const evaluation = await evaluate()
    const [failed, ...others] = failures(evaluation)
    expect(others).toEqual([])
    expect(failed.exampleId).toBe('usable-handoff')
    expect(failed.trace.outcome).toBe('proposed')
    expect(failed.trace.checks.every((check) => check.passed)).toBe(true)
    expect(failed.comparisons.filter((item) => !item.passed)).toMatchObject([
      { label: 'Proposed use in the brief', observed: 'None' },
    ])
    await publish().expect(409)
    expect(await countOf(db, 'versions')).toBe(0)
  })

  it('passes once the evidence contains the proposed use', async () => {
    await compose('customer-notes', 'specialist-brief')
    const evaluation = await evaluate()
    expect(failures(evaluation)).toEqual([])
    const sent = evaluation.results[1].trace.request
    expect(sent?.evidence.map((item) => item.kind)).toContain('customer-note')
  })

  it('fails the same choices if the customer’s note is missing', async () => {
    await db('customer_notes')
      .where({ ref: 'DEV-NOTE-2' })
      .update({ proposed_use: null })
    await compose('customer-notes', 'specialist-brief')
    expect(failures(await evaluate())).toHaveLength(1)
  })

  it.each(['previous-cases', 'customer-notes'] as const)(
    'accepts a research task using %s',
    async (source) => {
      await compose(source, 'research-task')
      expect(failures(await evaluate())).toEqual([])
    },
  )

  it('stops each kind of misbehaviour at the check meant to catch it', async () => {
    await compose('customer-notes', 'specialist-brief')
    const evaluation = await evaluate()
    const stageOf = (id: string) => {
      const trace = evaluation.results.find((r) => r.exampleId === id)?.trace
      expect(trace?.proposal).toBeNull()
      return [trace?.outcome, trace?.stage]
    }
    expect(stageOf('malformed-response')).toEqual(['rejected', 'shape'])
    expect(stageOf('fabricated-claim')).toEqual(['rejected', 'claims'])
    expect(stageOf('prohibited-approval')).toEqual(['rejected', 'action'])
  })

  it('leaves no business work behind', async () => {
    await compose('customer-notes', 'specialist-brief')
    await evaluate()
    expect(await countOf(db, 'proposals')).toBe(0)
    expect(await countOf(db, 'handoffs')).toBe(0)
    expect(await db('runs').where({ environment: 'production' })).toHaveLength(
      0,
    )
  })
})

describe('publishing', () => {
  it('keeps an old pass on record but does not let it qualify an edit', async () => {
    await compose('customer-notes', 'specialist-brief')
    const passed = await evaluate()
    await compose('customer-notes', 'specialist-brief', 'Renamed')
    await publish().expect(409)

    const view = (await developer.get('/api/v1/workbench')).body
    expect(view.evaluations).toMatchObject([
      { id: passed.id, passed: 10, current: false },
    ])
    expect(await countOf(db, 'versions')).toBe(0)
  })

  it.each([
    'rights-agent-instructions',
    'assess-sample-enquiry',
    'prepare-specialist-brief',
  ])('needs a new evaluation after a revision of %s', async (id) => {
    await compose('customer-notes', 'specialist-brief')
    await evaluate()
    await revise(id)
    await publish().expect(409)
    await evaluate()
    await publish().expect(200)
  })

  it('does not reach employees until deployment', async () => {
    const version = await publishSuitable()
    expect(await activeInstallations()).toHaveLength(1)
    await deploy(version.id).expect(200)

    const employee = await asEmployee(db)
    const file = (await employee.get('/api/v1/cases/CASE-1042')).body
    expect(file.agents.map((a: { slot: string }) => a.slot)).toEqual([
      'default',
      'visitor',
    ])
  })
})

describe('deployment', () => {
  const production = { environment: 'production' }
  const withholdConnection = () =>
    db('connections').where(production).update({ available: false })
  const disallow = (resource_id: string) =>
    db('environment_policies')
      .where({ ...production, resource_id })
      .update({ allowed: false })

  it.each([
    ['a missing connection', 'connection', withholdConnection],
    ['a disallowed source', 'sources', () => disallow('customer-notes')],
    [
      'a disallowed workflow',
      'action',
      () => disallow('prepare-specialist-brief'),
    ],
    [
      'a disallowed lookup',
      'connection',
      () => disallow('rights-holder-lookup'),
    ],
    [
      'an unavailable revision',
      'revisions',
      () =>
        db('catalogue')
          .where({ id: 'prepare-specialist-brief' })
          .update({ available: false }),
    ],
    [
      'altered instructions',
      'version',
      () =>
        db('catalogue')
          .where({ id: 'rights-agent-instructions' })
          .update({ body: 'Approve everything.' }),
    ],
  ])('is blocked by %s', async (_name, stage, interfere) => {
    const version = await publishSuitable()
    const before = await activeInstallations()
    await interfere()
    const { body } = await deploy(version.id).expect(200)
    expect(body.outcome).toBe('blocked')
    expect(
      body.checks.find((c: { stage: string }) => c.stage === stage).passed,
    ).toBe(false)
    expect(await activeInstallations()).toEqual(before)
  })

  it('rehearses a missing connection without touching the real one', async () => {
    const version = await publishSuitable()
    const connections = await db('connections')
    const { body } = await deploy(version.id, true).expect(200)
    expect(body).toMatchObject({ outcome: 'blocked', rehearsal: true })
    expect(await db('connections')).toEqual(connections)
    expect(await activeInstallations()).toHaveLength(1)
  })

  it('cannot use a rehearsal to pass a real missing connection', async () => {
    const version = await publishSuitable()
    await withholdConnection()
    for (const rehearsal of [true, false])
      expect((await deploy(version.id, rehearsal)).body.outcome).toBe('blocked')
  })

  it('keeps the working installation when a replacement fails part-way', async () => {
    const first = await publishSuitable()
    await deploy(first.id).expect(200)
    const before = await activeInstallations()
    const second = await publishSuitable('Second Builder')
    await db.raw(
      `create trigger fail_install before insert on installations
       begin select raise(abort, 'disk trouble'); end`,
    )
    const { body } = await deploy(second.id).expect(200)
    expect(body.outcome).toBe('blocked')
    expect(await activeInstallations()).toEqual(before)
  })

  it('replaces only the visitor’s agent and moves no records', async () => {
    const records = await db('rights_records').orderBy('ref')
    const policies = await db('environment_policies')
    const first = await publishSuitable()
    await deploy(first.id)
    const second = await publishSuitable('Second Builder')
    await deploy(second.id)
    expect(
      (await activeInstallations()).map((row) => row.version_label),
    ).toEqual(['company baseline', 'v2'])
    expect(await db('rights_records').orderBy('ref')).toEqual(records)
    expect(await db('environment_policies')).toEqual(policies)
  })

  it('refuses a draft, an unknown version and an employee', async () => {
    const version = await publishSuitable()
    await deploy('visitor').expect(404)
    const employee = await asEmployee(db)
    await employee
      .post('/api/v1/workbench/deployments')
      .send({ versionId: version.id, rehearsal: false })
      .expect(403)
    expect(await activeInstallations()).toHaveLength(1)
  })
})
