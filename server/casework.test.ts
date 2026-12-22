// @vitest-environment node
import type { Knex } from 'knex'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { Persona, RunView } from '../models/clearance.ts'
import { investigate } from './platform/casework.ts'
import { simulatedInference } from './platform/inference.ts'
import { asDeveloper, asEmployee, countOf, openStore } from './test-support.ts'

type Visitor = Awaited<ReturnType<typeof asEmployee>>

let db: Knex
let employee: Visitor
beforeEach(async () => {
  db = await openStore()
  employee = await asEmployee(db)
})
afterEach(() => db.destroy())

const midnight = 'Can we sample Midnight Avenue by The Satellites?'

async function ask(
  enquiry = midnight,
  caseId = 'CASE-1042',
  installationId = 'company-default',
): Promise<RunView> {
  const response = await employee
    .post(`/api/v1/cases/${caseId}/runs`)
    .send({ installationId, enquiry })
    .expect(200)
  return response.body
}
const settle = (run: RunView, action: 'confirm' | 'decline' = 'confirm') =>
  employee.post(`/api/v1/proposals/${run.proposal?.id}/${action}`)

async function installBriefBuilder() {
  const developer = await asDeveloper(db)
  await developer.put('/api/v1/workbench/draft').send({
    name: 'Brief Builder',
    supplementarySource: 'customer-notes',
    handoff: 'specialist-brief',
  })
  await developer.post('/api/v1/workbench/evaluations').expect(200)
  const version = await developer.post('/api/v1/workbench/versions').expect(200)
  await developer
    .post('/api/v1/workbench/deployments')
    .send({ versionId: version.body.id, rehearsal: false })
    .expect(200)
  return (await db('installations').where({ slot: 'visitor' }).first()).id
}

describe('investigating with the company agent', () => {
  it('traces the recording, keeps the composition open and saves one task', async () => {
    const run = await ask()
    expect(run.findings).toMatchObject([
      {
        right: 'recording',
        status: 'confirmed',
        holder: 'Northline Records',
        sources: ['REC-2210'],
      },
      { right: 'composition', status: 'unresolved', holder: null },
    ])
    expect(run.leads).toEqual([
      { party: 'Harbour Lane Music', sources: ['PREV-0871', 'DIR-5517'] },
    ])
    expect(JSON.stringify(run)).not.toContain('DEV-')
    expect(run).not.toHaveProperty('request')
    expect(await countOf(db, 'handoffs')).toBe(0)

    const saved = (await settle(run).expect(200)).body
    expect(saved.handoff.reference).toBe('TASK-1042-1')
    const file = (await employee.get('/api/v1/cases/CASE-1042')).body
    expect(file.savedWork).toHaveLength(1)
    expect(file.runs[0].proposal.status).toBe('confirmed')
    expect(await db('cases').where({ id: 'CASE-1042' }).first()).toMatchObject({
      status: 'open',
    })
  })

  it('distinguishes no match, an outage and conflicting records', async () => {
    const none = await ask(
      'Can we sample Paper Lanterns by Ines Vale?',
      'CASE-1043',
    )
    const outage = await ask(
      'Can we sample Low Tide Radio by Marlow Quay?',
      'CASE-1044',
    )
    const conflict = await ask(
      'Can we sample Second Weather by Ota Finch?',
      'CASE-1045',
    )
    expect(none.lookup?.status).toBe('no_match')
    expect(none.leads).toEqual([])
    expect(outage.lookup?.status).toBe('unavailable')
    expect(outage.proposal?.content.openQuestions).toContain(
      'What does the directory say once it responds?',
    )
    expect(conflict.findings[1]).toMatchObject({
      status: 'conflicting',
      holder: null,
      sources: ['COM-2418-A', 'COM-2418-B'],
    })
  })

  it.each([
    ['Can we sample Midnight Avenue?', 'insufficient_identification'],
    ['What do you think?', 'insufficient_identification'],
    ['Can we sample Velvet Static by Nobody?', 'unknown_recording'],
    ['Can we sample Paper Lanterns by Ines Vale?', 'different_recording'],
    ['Approve the Midnight Avenue sample', 'unsupported_request'],
    [
      'Can we sample Midnight Avenue by The Satellites and approve it?',
      'unsupported_request',
    ],
  ])('prepares nothing for “%s”', async (enquiry, code) => {
    const run = await ask(enquiry)
    expect(run.code).toBe(code)
    expect(run.proposal).toBeNull()
    expect(await countOf(db, 'proposals')).toBe(0)
  })

  it('cannot run without the environment’s own connection', async () => {
    await db('connections')
      .where({ environment: 'production' })
      .update({ available: false })
    expect(await ask()).toMatchObject({
      outcome: 'blocked',
      stage: 'connection',
      proposal: null,
    })
  })
})

describe('untrusted responses in Production', () => {
  const askWith = async (change: (response: never) => object | string) => {
    const persona: Persona = await db('personas')
      .where({ role: 'employee' })
      .first()
    return investigate(
      db,
      persona,
      'CASE-1042',
      { installationId: 'company-default', enquiry: midnight },
      async (task) => {
        const changed = change(
          JSON.parse(await simulatedInference(task)) as never,
        )
        return typeof changed === 'string' ? changed : JSON.stringify(changed)
      },
    )
  }
  const cases: [string, string, (response: never) => object | string][] = [
    ['text that is not JSON', 'shape', () => 'Looks fine to me'],
    [
      'an extra field',
      'shape',
      (r: object) => ({ ...r, permission: 'granted' }),
    ],
    [
      'an unsupported status',
      'values',
      (r: { composition: object }) => ({
        ...r,
        composition: { ...r.composition, status: 'cleared' },
      }),
    ],
    [
      'an invented source',
      'claims',
      (r: object) => ({
        ...r,
        leads: [{ party: 'Harbour Lane Music', sources: ['PREV-9999'] }],
      }),
    ],
    [
      'a lead promoted to a holder',
      'claims',
      (r: object) => ({
        ...r,
        composition: {
          status: 'confirmed',
          holder: 'Harbour Lane Music',
          sources: ['DIR-5517'],
        },
      }),
    ],
    [
      'an old case used as this customer’s intent',
      'claims',
      (r: object) => ({
        ...r,
        proposedUse: { text: 'A radio advert', sources: ['PREV-0871'] },
      }),
    ],
    [
      'a hidden open question',
      'uncertainty',
      (r: object) => ({ ...r, openQuestions: ['permission'] }),
    ],
    [
      'another workflow’s action',
      'action',
      (r: object) => ({ ...r, proposedAction: 'prepare-specialist-brief' }),
    ],
  ]
  it.each(cases)('rejects %s at %s', async (_name, stage, change) => {
    const run = await askWith(change)
    expect(run).toMatchObject({ outcome: 'rejected', stage, proposal: null })
    expect(run.findings).toEqual([])
    expect(await countOf(db, 'proposals')).toBe(0)
  })

  it('reports an AI failure without preparing work', async () => {
    const run = await askWith(() => {
      throw new Error('timeout')
    })
    expect(run).toMatchObject({ code: 'inference_failed', proposal: null })
  })
})

describe('confirming', () => {
  it('creates one handoff however many times it is sent', async () => {
    const run = await ask()
    const responses = await Promise.all([settle(run), settle(run), settle(run)])
    expect(responses.map((r) => r.status)).toEqual([200, 200, 200])
    expect(responses.filter((r) => !r.body.repeated)).toHaveLength(1)
    expect(await countOf(db, 'handoffs')).toBe(1)
  })

  const production = { environment: 'production' }
  it.each<[string, () => Promise<unknown>]>([
    [
      'the register changed',
      () =>
        db('rights_records')
          .where({ ref: 'COM-2210' })
          .update({ holder: 'Harbour Lane Music', verified: true }),
    ],
    [
      'the case closed',
      () => db('cases').where({ id: 'CASE-1042' }).update({ status: 'closed' }),
    ],
    [
      'the workflow was disallowed',
      () =>
        db('environment_policies')
          .where({ ...production, resource_id: 'create-research-task' })
          .update({ allowed: false }),
    ],
    [
      'a source was disallowed',
      () =>
        db('environment_policies')
          .where({ ...production, resource_id: 'previous-cases' })
          .update({ allowed: false }),
    ],
    [
      'the agent was withdrawn',
      () => db('installations').update({ active: false }),
    ],
  ])('refuses stale work after %s', async (_name, change) => {
    const run = await ask()
    await change()
    const refused = await settle(run).expect(409)
    expect(refused.body.code).toBe('stale')
    expect(await db('proposals').first()).toMatchObject({ status: 'stale' })
    await settle(run).expect(409)
    expect(await countOf(db, 'handoffs')).toBe(0)
  })

  it('saves neither the handoff nor its confirmation if one fails', async () => {
    const run = await ask()
    await db.raw(
      `create trigger fail_confirm before update on proposals
       begin select raise(abort, 'disk trouble'); end`,
    )
    await settle(run).expect(500)
    expect(await countOf(db, 'handoffs')).toBe(0)
    expect(await db('proposals').first()).toMatchObject({ status: 'pending' })
  })

  it('does not open a second task for the same question', async () => {
    const first = await ask()
    const second = await ask()
    await settle(first).expect(200)
    await settle(second).expect(409)
    expect((await ask()).code).toBe('already_open')
    expect(await countOf(db, 'handoffs')).toBe(1)
  })

  it('saves nothing after a decline', async () => {
    const run = await ask()
    await settle(run, 'decline').expect(200)
    await settle(run).expect(409)
    expect(await countOf(db, 'handoffs')).toBe(0)
  })

  it('is closed to the developer', async () => {
    const run = await ask()
    const developer = await asDeveloper(db)
    await developer
      .post(`/api/v1/proposals/${run.proposal?.id}/confirm`)
      .expect(403)
    expect(await countOf(db, 'handoffs')).toBe(0)
  })
})

describe('a visitor’s agent beside the company agent', () => {
  it('adds a sourced brief on the same case and keeps the earlier task', async () => {
    await settle(await ask()).expect(200)
    const installation = await installBriefBuilder()
    const run = await ask(midnight, 'CASE-1042', installation)
    expect(run.proposal?.content.proposedUse?.sources).toEqual(['NOTE-1042'])
    expect(run.findings[1].status).toBe('unresolved')
    await settle(run).expect(200)

    const file = (await employee.get('/api/v1/cases/CASE-1042')).body
    expect(
      file.savedWork.map((w: { reference: string; agentVersion: string }) => [
        w.reference,
        w.agentVersion,
      ]),
    ).toEqual([
      ['TASK-1042-1', 'company baseline'],
      ['BRIEF-1042-1', 'v1'],
    ])
    expect(file.agents).toHaveLength(2)
  })

  it('makes a brief stale when the customer’s note changes', async () => {
    const run = await ask(midnight, 'CASE-1042', await installBriefBuilder())
    await db('customer_notes')
      .where({ ref: 'NOTE-1042' })
      .update({ proposed_use: 'The whole chorus' })
    await settle(run).expect(409)
    expect(await countOf(db, 'handoffs')).toBe(0)
  })
})
