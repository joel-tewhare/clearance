// @vitest-environment node
// One block per finding in docs/reviews/clearance-mvp.md, then one per server
// finding in docs/reviews/clearance-mvp-remediation.md ("second review").
import type { Knex } from 'knex'
import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  DraftChoices,
  EvidenceItem,
  RunView,
} from '../models/clearance.ts'
import { resetDemonstration } from './db/baseline.ts'
import { checkResponse } from './platform/checks.ts'
import createServer, * as serverModule from './server.ts'
import { asDeveloper, asEmployee, countOf, openStore } from './test-support.ts'

type Visitor = Awaited<ReturnType<typeof asDeveloper>>

let db: Knex
let developer: Visitor
let employee: Visitor
async function freshStore() {
  db = await openStore()
  developer = await asDeveloper(db)
  employee = await asEmployee(db)
}
beforeEach(freshStore)
afterEach(() => db.destroy())

const brief: DraftChoices = {
  name: 'Brief Builder',
  supplementarySource: 'customer-notes',
  handoff: 'specialist-brief',
}
const save = (choices = brief) =>
  developer.put('/api/v1/workbench/draft').send(choices)
const evaluate = () => developer.post('/api/v1/workbench/evaluations')
const publish = () => developer.post('/api/v1/workbench/versions')
const deploy = (versionId: string) =>
  developer
    .post('/api/v1/workbench/deployments')
    .send({ versionId, rehearsal: false })
const investigate = (
  enquiry = 'Can we sample Midnight Avenue by The Satellites?',
  installationId = 'company-default',
) =>
  employee
    .post('/api/v1/cases/CASE-1042/runs')
    .send({ installationId, enquiry })
const ask = async (...input: Parameters<typeof investigate>) =>
  (await investigate(...input).expect(200)).body as RunView
const settle = (run: RunView, action: 'confirm' | 'decline' = 'confirm') =>
  employee.post(`/api/v1/proposals/${run.proposal?.id}/${action}`)

async function publishDraft(choices = brief): Promise<string> {
  await save(choices).expect(200)
  await evaluate().expect(200)
  return (await publish().expect(200)).body.id
}
async function install(choices = brief): Promise<string> {
  await deploy(await publishDraft(choices)).expect(200)
  return (
    await db('installations').where({ slot: 'visitor', active: true }).first()
  ).id
}
const withdraw = (id: string) =>
  db('catalogue').where({ id }).update({ available: false })
const forbidLookup = () =>
  db('environment_policies')
    .where({ environment: 'production', resource_id: 'rights-holder-lookup' })
    .update({ allowed: false })

describe('work overtaken by a reset or a change of role', () => {
  // Work saved just before a reset cannot be read back just after it.
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  type Start = () => PromiseLike<{ status: number }>
  const work: [string, () => Promise<Start>][] = [
    ['saving a draft', async () => () => save()],
    [
      'evaluating',
      async () => {
        await save()
        return () => evaluate()
      },
    ],
    [
      'publishing',
      async () => {
        await save()
        await evaluate()
        return () => publish()
      },
    ],
    [
      'deploying',
      async () => {
        const version = await publishDraft()
        return () => deploy(version)
      },
    ],
    ['investigating', async () => () => investigate()],
    [
      'confirming',
      async () => {
        const run = await ask()
        return () => settle(run)
      },
    ],
    [
      'declining',
      async () => {
        const run = await ask()
        return () => settle(run, 'decline')
      },
    ],
    [
      'a refused request',
      async () => () => developer.get('/api/v1/cases/CASE-1042'),
    ],
    ['a refused publication', async () => () => publish()],
  ]
  const byEmployee = ['investigating', 'confirming', 'declining']
  const chooseRole: [string, () => Promise<Start>] = [
    'choosing a role',
    async () => () =>
      developer.post('/api/v1/session').send({ personaId: 'tomas-reid' }),
  ]

  // Interrupts after each of the first 40 queries, then at every 37th.
  const next = (after: number) => after + (after < 40 ? 1 : 37)

  it.each([...work, chooseRole])(
    'leaves only the baseline, whenever it lands while %s',
    async (_name, prepare) => {
      for (let after = 1, landed = true; landed; after = next(after)) {
        await db.destroy()
        await freshStore()
        const start = await prepare()
        let queries = 0
        let reset: Promise<void> | null = null
        const listen = () => {
          queries += 1
          if (queries === after) reset = resetDemonstration(db)
        }
        db.on('query', listen)
        await start()
        db.removeListener('query', listen)
        landed = reset !== null
        await reset

        if (!landed) break
        for (const table of [
          'drafts',
          'evaluations',
          'versions',
          'deployments',
          'runs',
          'proposals',
          'handoffs',
          'events',
          'sessions',
        ])
          expect([after, table, await countOf(db, table)]).toEqual([
            after,
            table,
            0,
          ])
        expect(await db('installations').pluck('id')).toEqual([
          'company-default',
        ])
      }
    },
    30_000,
  )

  // The database itself notes any write made once the session has ended.
  it.each(work)(
    'saves nothing once the session has ended while %s',
    async (name, prepare) => {
      const statuses = new Set<number>()
      const persona_id = byEmployee.includes(name)
        ? 'tomas-reid'
        : 'priya-raman'
      for (let after = 1, landed = true; landed; after = next(after)) {
        await db.destroy()
        await freshStore()
        const start = await prepare()
        const session = await db('sessions').where({ persona_id }).first()
        await db.raw('create table late_writes (name text)')
        for (const [table, action] of [
          ['drafts', 'insert'],
          ['drafts', 'update'],
          ['evaluations', 'insert'],
          ['versions', 'insert'],
          ['installations', 'insert'],
          ['deployments', 'insert'],
          ['runs', 'insert'],
          ['proposals', 'insert'],
          ['proposals', 'update'],
          ['handoffs', 'insert'],
          ['events', 'insert'],
        ])
          await db.raw(
            `create trigger late_${table}_${action} after ${action} on ${table}
             when not exists (select 1 from sessions where id = '${session.id}')
             begin insert into late_writes values ('${table}'); end`,
          )
        let queries = 0
        let change: Promise<unknown> | null = null
        const listen = () => {
          queries += 1
          // As taking another role does, queued ahead of the next query.
          if (queries === after)
            change = db('sessions')
              .where({ id: session.id })
              .del()
              .then((rows) => rows)
        }
        db.on('query', listen)
        statuses.add((await start()).status)
        db.removeListener('query', listen)
        landed = change !== null
        await change
        expect([after, await db('late_writes').pluck('name')]).toEqual([
          after,
          [],
        ])
      }
      expect([...statuses]).toContain(401)
    },
    30_000,
  )

  it('does not let an evaluation from before a reset qualify a new draft', async () => {
    await save()
    await Promise.all([evaluate(), resetDemonstration(db)])
    developer = await asDeveloper(db)
    await save().expect(200)
    await publish().expect(409)
  })
})

describe('finding 3: directory availability and permission', () => {
  it('refuses a proposal that used the directory once permission is withdrawn', async () => {
    const run = await ask()
    await forbidLookup()
    const refused = await settle(run).expect(409)
    expect(refused.body).toMatchObject({ code: 'stale' })
    expect(refused.body.message).toContain('does not permit')
    expect(await countOf(db, 'handoffs')).toBe(0)

    const review = await ask()
    expect(review).toMatchObject({ outcome: 'blocked', stage: 'permission' })
  })

  it.each([
    [
      'its connection is down',
      () => db('connections').update({ available: false }),
    ],
    ['the operation is unavailable', () => withdraw('rights-holder-lookup')],
  ])('keeps a retrieved lead while %s', async (_name, interrupt) => {
    const run = await ask()
    await interrupt()
    const saved = (await settle(run).expect(200)).body
    expect(saved.handoff.content.leads[0].sources).toContain('DIR-5517')
  })

  it('leaves a proposal alone if it never consulted the directory', async () => {
    await db('rights_records')
      .where({ ref: 'COM-2210' })
      .update({ holder: 'Harbour Lane Music', verified: true })
    const run = await ask(undefined, await install())
    expect(run.lookup?.status).toBe('not_needed')
    await forbidLookup()
    await settle(run).expect(200)
  })
})

describe('finding 4: an unavailable revision', () => {
  it('blocks release without hiding evidence or other choices', async () => {
    await publishDraft()
    const [evaluation] = (await developer.get('/api/v1/workbench')).body
      .evaluations
    await withdraw('prepare-specialist-brief')

    const view = (await developer.get('/api/v1/workbench').expect(200)).body
    expect(view.evaluations[0]).toEqual(evaluation)
    expect(
      view.draft.compatibility.find(
        (c: { stage: string }) => c.stage === 'revisions',
      ),
    ).toMatchObject({ passed: false })
    const detail = await developer
      .get(`/api/v1/workbench/evaluations/${evaluation.id}`)
      .expect(200)
    expect(detail.body.results).toHaveLength(10)

    await evaluate().expect(409)
    expect(await countOf(db, 'evaluations')).toBe(1)
    await save({ ...brief, handoff: 'research-task' }).expect(200)
    await evaluate().expect(200)
    await publish().expect(200)
  })

  it('explains why an evaluated draft cannot be published', async () => {
    await save()
    await evaluate().expect(200)
    await withdraw('prepare-specialist-brief')
    const refused = await publish().expect(409)
    expect(refused.body.message).toContain('no longer available')
  })
})

describe('finding 5: response checks', () => {
  const entry = (
    ref: string,
    right: 'recording' | 'composition',
    holder: string,
  ): EvidenceItem => ({
    ref,
    kind: 'rights-record',
    title: ref,
    detail: ref,
    right,
    holder,
    verified: true,
  })
  const evidence = [
    entry('REC', 'recording', 'Label'),
    entry('COM-A', 'composition', 'One'),
    entry('COM-B', 'composition', 'Two'),
  ]
  const sound = {
    recording: { status: 'confirmed', holder: 'Label', sources: ['REC'] },
    composition: {
      status: 'conflicting',
      holder: null,
      sources: ['COM-A', 'COM-B'],
    },
    leads: [],
    proposedUse: null,
    openQuestions: ['composition_conflict', 'permission'],
    proposedAction: 'create-research-task',
  }
  const failedStage = (change: object) =>
    checkResponse(JSON.stringify({ ...sound, ...change }), {
      evidence,
      lookup: 'match',
      permittedAction: 'create-research-task',
    }).checks.find((check) => !check.passed)?.stage
  const asking = (...extra: string[]) => ({
    openQuestions: [...sound.openQuestions, ...extra],
  })
  const citing = (...sources: string[]) => ({
    composition: { ...sound.composition, sources },
  })

  it('accepts a response the evidence supports', () => {
    expect(failedStage({})).toBeUndefined()
  })

  it.each([
    ['a blank question', 'values', asking('')],
    ['an inherited property name', 'values', asking('toString')],
    ['a repeated question', 'values', asking('permission')],
    ['a settled question', 'uncertainty', asking('recording_conflict')],
    ['a false outage', 'uncertainty', asking('directory_unavailable')],
    ['a conflict citing one side', 'claims', citing('COM-A')],
    ['a conflict citing nothing', 'claims', citing()],
  ])('rejects %s at %s', (_name, stage, change) => {
    expect(failedStage(change)).toBe(stage)
  })
})

describe('finding 6: separately reviewed research tasks', () => {
  it('saves each one, and each only once', async () => {
    const first = await ask()
    const second = await ask()
    await settle(first).expect(200)
    await settle(second).expect(200)
    expect((await settle(second).expect(200)).body.repeated).toBe(true)
    expect(
      await db('handoffs').orderBy('reference').pluck('reference'),
    ).toEqual(['TASK-1042-1', 'TASK-1042-2'])
    expect((await ask()).proposal).not.toBeNull()
  })
})

describe('finding 7: an unavailable directory operation', () => {
  it('blocks deployment and keeps what is installed', async () => {
    const version = await publishDraft()
    await withdraw('rights-holder-lookup')
    const { body } = await deploy(version).expect(200)
    expect(body.outcome).toBe('blocked')
    expect(
      body.checks.filter((c: { passed: boolean }) => !c.passed),
    ).toMatchObject([{ stage: 'operation' }])
    expect(await countOf(db, 'installations')).toBe(1)
  })

  it('blocks employee runs, evaluation and publication', async () => {
    await save()
    await evaluate().expect(200)
    await withdraw('rights-holder-lookup')
    expect(await ask()).toMatchObject({
      outcome: 'blocked',
      stage: 'operation',
      proposal: null,
    })
    await evaluate().expect(409)
    await publish().expect(409)
  })
})

describe('finding 8: a save that cannot be read back', () => {
  it('is reported as a server failure, and a retry finds the saved work', async () => {
    const run = await ask()
    const { result } = await db('runs').where({ id: run.id }).first('result')
    // The handoff is saved, then the record it is read back from is damaged.
    await db.raw(
      `create trigger fail_read_back after insert on handoffs
       begin update runs set result = 'damaged'
         where id = (select run_id from proposals where id = new.proposal_id);
       end`,
    )
    const failed = await settle(run).expect(500)
    expect(failed.body.message).not.toMatch(/nothing was saved/i)
    expect(await countOf(db, 'handoffs')).toBe(1)

    await db.raw('drop trigger fail_read_back')
    await db('runs').where({ id: run.id }).update({ result })
    expect((await settle(run).expect(200)).body.repeated).toBe(true)
    expect(await countOf(db, 'handoffs')).toBe(1)
  })
})

describe('finding 9: refused release attempts', () => {
  const refusals = () =>
    db('events').where({ kind: 'release_refused' }).pluck('summary')

  it('records a refused publication without creating a version', async () => {
    await save()
    await evaluate()
    await save({ ...brief, name: 'Renamed' })
    const refused = await publish().expect(409)
    expect(await refusals()).toEqual([
      expect.stringContaining(refused.body.message),
    ])
    expect(await countOf(db, 'versions')).toBe(0)
  })

  it('records refused deployments without creating an installation', async () => {
    const version = await publishDraft()
    await deploy('unknown').expect(404)
    await deploy(version).expect(200)
    await deploy(version).expect(409)
    expect(await refusals()).toHaveLength(2)
    expect(await countOf(db, 'deployments')).toBe(1)
    expect(await countOf(db, 'installations')).toBe(2)
  })
})

describe('finding 10: a blank title or artist', () => {
  it.each([
    'Can we sample Midnight Avenue by ?',
    'Can we sample Midnight Avenue by ""?',
    'Can we sample Midnight Avenue by “ ”?',
    'Can we sample "" by The Satellites?',
    'Can we sample ? by The Satellites?',
  ])('asks for more detail: %s', async (enquiry) => {
    expect(await ask(enquiry)).toMatchObject({
      outcome: 'clarify',
      code: 'insufficient_identification',
    })
  })
})

describe('restored eligibility', () => {
  it('returns with the exact definition while its conditions hold', async () => {
    await save()
    await evaluate()
    await save({ ...brief, name: 'Renamed' })
    await publish().expect(409)
    await save()
    await publish().expect(200)
  })

  it('does not return if a required example was never passed', async () => {
    await save()
    await evaluate()
    const example = await db('examples').first()
    await db('evaluation_results').where({ example_id: example.id }).del()
    await publish().expect(409)
  })
})

describe('local trust boundary', () => {
  it('listens on the loopback address only', async () => {
    const { listenLocally } = serverModule as unknown as {
      listenLocally: (
        db: Knex,
        port: number,
      ) => Promise<{ address(): { address: string }; close(): void }>
    }
    const server = await listenLocally(db, 0)
    expect(server.address().address).toBe('127.0.0.1')
    server.close()
  })

  it('refuses requests addressed to another host, including reset', async () => {
    await save()
    const server = request(createServer(db))
    await server
      .post('/api/v1/reset')
      .set('Host', 'clearance.example')
      .send({ confirm: 'reset' })
      .expect(403)
    expect(await countOf(db, 'drafts')).toBe(1)
    for (const host of ['localhost:3000', '127.0.0.1:3000', '[::1]:3000'])
      await server.get('/api/v1/session').set('Host', host).expect(200)
  })

  it('still needs an explicit confirmation to reset', async () => {
    await save()
    await request(createServer(db)).post('/api/v1/reset').expect(400)
    expect(await countOf(db, 'drafts')).toBe(1)
  })
})

describe('second review, finding 4: a resource with no current revision', () => {
  it.each([
    ['prepare-specialist-brief', { ...brief, handoff: 'research-task' }],
    ['customer-notes', { ...brief, supplementarySource: 'previous-cases' }],
    ['rights-agent-instructions', null],
    ['assess-sample-enquiry', null],
  ] as [string, DraftChoices | null][])(
    'keeps the workbench and earlier results readable without %s',
    async (id, alternative) => {
      await publishDraft()
      await db('catalogue')
        .where({ id })
        .update({ available: false, current: false })
      const view = (await developer.get('/api/v1/workbench').expect(200)).body
      expect(view.evaluations[0]).toMatchObject({ passed: 10 })
      // Current only while the draft can still be resolved and matches.
      expect(view.evaluations[0].current).toBe(Boolean(view.draft?.fingerprint))
      const detail = await developer
        .get(`/api/v1/workbench/evaluations/${view.evaluations[0].id}`)
        .expect(200)
      expect(detail.body.results).toHaveLength(10)

      await evaluate().expect(409)
      if (!alternative) return
      await save(alternative).expect(200)
      await evaluate().expect(200)
    },
  )
})

describe('second review, finding 5: a proposal accepted under older rules', () => {
  /** Leaves what a version with weaker checks would have left behind. */
  async function weaken(
    run: RunView,
    change: { response?: boolean; content?: boolean },
  ) {
    const row = await db('runs').where({ id: run.id }).first()
    const trace = JSON.parse(row.result)
    const response = JSON.parse(trace.response)
    response.openQuestions.push('')
    if (change.response)
      await db('runs')
        .where({ id: run.id })
        .update({
          result: JSON.stringify({
            ...trace,
            response: JSON.stringify(response),
          }),
        })
    const content = run.proposal?.content
    if (change.content)
      await db('proposals')
        .where({ id: run.proposal?.id })
        .update({
          content: JSON.stringify({
            ...content,
            openQuestions: [...(content?.openQuestions ?? []), null],
          }),
        })
  }

  it.each([
    ['a response the checks now reject', { response: true, content: true }],
    ['content its response does not support', { content: true }],
  ])('cannot be confirmed with %s', async (_name, change) => {
    const run = await ask()
    await weaken(run, change)
    expect((await settle(run).expect(409)).body.code).toBe('stale')
    expect(await countOf(db, 'handoffs')).toBe(0)
    await settle(await ask()).expect(200)
  })
})

describe('second review, finding 6: changed requirements', () => {
  const requirement = async (id: string, change: object) => {
    const row = await db('examples').where({ id }).first()
    await db('examples')
      .where({ id })
      .update({
        expected: JSON.stringify({ ...JSON.parse(row.expected), ...change }),
      })
  }
  const stricter = () =>
    requirement('usable-handoff', { briefProposedUse: 'Something else' })
  const stillMet = () => requirement('unknown-recording', { stage: 'enquiry' })

  it('needs a new pass even when the example keeps its name', async () => {
    await save()
    await evaluate()
    await stricter()
    const refused = await publish().expect(409)
    expect(refused.body.message).toContain('have changed')
    expect((await evaluate()).body.passed).toBe(9)
    await publish().expect(409)
  })

  it('counts a changed enquiry as a changed requirement', async () => {
    await save()
    await evaluate()
    await db('cases')
      .where({ id: 'DEV-CASE-1' })
      .update({ enquiry: 'Can I sample Copper Sky by Vela North?' })
    await publish().expect(409)
    await evaluate()
    await publish().expect(200)
  })

  it('applies to deployment, which a new pass then allows', async () => {
    const version = await publishDraft()
    await stillMet()
    const { body } = await deploy(version).expect(200)
    expect(
      body.checks.filter((c: { passed: boolean }) => !c.passed),
    ).toMatchObject([{ stage: 'evaluation' }])
    expect(await countOf(db, 'installations')).toBe(1)

    expect((await evaluate()).body.passed).toBe(10)
    expect((await deploy(version)).body.outcome).toBe('installed')
  })

  it('keeps the earlier result as it was, and says it no longer applies', async () => {
    await save()
    const before = (await evaluate()).body
    await stillMet()
    await db('examples')
      .where({ id: 'known-rights' })
      .update({ expectation: 'Reworded', title: 'Reworded' })
    const { body } = await developer
      .get(`/api/v1/workbench/evaluations/${before.id}`)
      .expect(200)
    expect(body.results).toEqual(before.results)
    expect(body).toMatchObject({ current: true, requirementsCurrent: false })
  })
})

describe('second review, finding 7: withdrawn, with an older revision left', () => {
  const supersede = async (id: string, available: boolean) => {
    const row = await db('catalogue').where({ id }).first()
    await db('catalogue').where({ id }).update({ current: false })
    await db('catalogue').insert({ ...row, revision: 2, available })
  }
  const shared = [
    'rights-register',
    'rights-holder-lookup',
    'rights-agent-instructions',
    'assess-sample-enquiry',
  ]

  it.each([...shared, 'customer-notes', 'prepare-specialist-brief'])(
    'blocks evaluation, publication and deployment for %s',
    async (id) => {
      const version = await publishDraft()
      await save({ ...brief, name: 'Unpublished' })
      await evaluate().expect(200)
      await supersede(id, false)
      await evaluate().expect(409)
      await publish().expect(409)
      expect((await deploy(version)).body.outcome).toBe('blocked')
    },
  )

  it.each([...shared, 'create-research-task'])(
    'blocks an installed agent and its pending work for %s',
    async (id) => {
      const pending = await ask()
      await supersede(id, false)
      expect(await ask()).toMatchObject({ outcome: 'blocked', proposal: null })
      // A lead already retrieved outlives the lookup, as decided earlier.
      await settle(pending).expect(id === 'rights-holder-lookup' ? 200 : 409)
    },
  )

  it('lets an installed agent keep its own revision when a newer one is offered', async () => {
    await supersede('rights-agent-instructions', true)
    expect((await ask()).outcome).toBe('proposed')
  })
})

describe('deployment checks and installation', () => {
  it('never installs after permission is withdrawn part-way', async () => {
    for (let after = 1, landed = true; landed; after += 1) {
      await db.destroy()
      await freshStore()
      const version = await publishDraft()
      await db.raw('create table late_writes (name text)')
      await db.raw(
        `create trigger late_install after insert on installations
         when exists (select 1 from environment_policies where allowed = 0)
         begin insert into late_writes values ('installations'); end`,
      )
      let queries = 0
      let change: Promise<unknown> | null = null
      const listen = () => {
        queries += 1
        if (queries === after) change = forbidLookup().then((rows) => rows)
      }
      db.on('query', listen)
      await deploy(version)
      db.removeListener('query', listen)
      landed = change !== null
      await change
      expect([after, await countOf(db, 'late_writes')]).toEqual([after, 0])
    }
  }, 30_000)
})

describe('evaluation contract and qualification at commitment', () => {
  const contractHolds = async () => {
    const view = (await developer.get('/api/v1/workbench').expect(200)).body
    return view.draft.release.eligible as boolean
  }

  it('ends applicability when the example is moved to another case with the same enquiry', async () => {
    await save()
    await evaluate().expect(200)
    expect(await contractHolds()).toBe(true)
    await db('examples')
      .where({ id: 'usable-handoff' })
      .update({ case_id: 'DEV-CASE-8' })
    expect(await contractHolds()).toBe(false)
    await publish().expect(409)
    expect((await evaluate()).body.passed).toBe(9)
  })

  it('ends applicability when the evidence that example uses changes', async () => {
    await save()
    await evaluate().expect(200)
    await db('customer_notes')
      .where({ case_id: 'DEV-CASE-2' })
      .update({ proposed_use: 'A different intended use' })
    expect(await contractHolds()).toBe(false)
    await publish().expect(409)
  })

  it('keeps applicability when unused company data changes', async () => {
    await save()
    await evaluate().expect(200)
    await db('rights_records')
      .where({ environment: 'production', ref: 'REC-2210' })
      .update({
        detail: 'Changed in Production, which this evaluation does not use.',
      })
    await db('previous_cases')
      .where({ ref: 'DEV-PREV-2' })
      .update({ detail: 'Changed unused previous case.' })
    expect(await contractHolds()).toBe(true)
    await publish().expect(200)
  })

  it('ends applicability when a consulted rights record changes', async () => {
    await save()
    await evaluate().expect(200)
    await db('rights_records')
      .where({ ref: 'DEV-REC-2' })
      .update({ detail: 'Recording register: the holder is now disputed.' })
    expect(await contractHolds()).toBe(false)
  })

  it('records nothing when the contract changes while the evaluation runs', async () => {
    await save()
    const real = db.transaction.bind(db)
    let held = false
    Object.defineProperty(db, 'transaction', {
      configurable: true,
      writable: true,
      value: (callback: (trx: Knex.Transaction) => Promise<unknown>) => {
        if (held) return real(callback)
        held = true
        return db('customer_notes')
          .where({ case_id: 'DEV-CASE-2' })
          .update({ proposed_use: 'Changed during the evaluation' })
          .then(() => real(callback))
      },
    })
    const response = await evaluate()
    Object.defineProperty(db, 'transaction', {
      configurable: true,
      writable: true,
      value: real,
    })
    expect(response.status).toBe(409)
    expect(await countOf(db, 'evaluations')).toBe(0)
  })

  it('does not install when a failing evaluation commits before installation', async () => {
    const version = await publishDraft()
    const real = db.transaction.bind(db)
    let held = false
    Object.defineProperty(db, 'transaction', {
      configurable: true,
      writable: true,
      value: (callback: (trx: Knex.Transaction) => Promise<unknown>) => {
        if (held) return real(callback)
        held = true
        return db('customer_notes')
          .where({ case_id: 'DEV-CASE-2' })
          .update({
            proposed_use: 'Something the brief example does not expect',
          })
          .then(() => evaluate())
          .then(() => real(callback))
      },
    })
    const outcome = await deploy(version)
    Object.defineProperty(db, 'transaction', {
      configurable: true,
      writable: true,
      value: real,
    })
    expect(outcome.status).toBe(409)
    expect(await countOf(db, 'installations')).toBe(1)
  })

  it('does not record a pass against requirements the run did not use', async () => {
    const example = await db('examples').where({ id: 'usable-handoff' }).first()
    const original = {
      expected: example.expected,
      expectation: example.expectation,
    }
    const stricter = JSON.parse(example.expected)
    stricter.briefProposedUse = 'A use the customer notes do not contain'
    await db('examples')
      .where({ id: example.id })
      .update({
        expected: JSON.stringify(stricter),
        expectation: 'The brief names a use the notes do not contain.',
      })
    await save()
    let restored: Promise<unknown> | null = null
    const restore = (_rows: unknown, query: { sql: string }) => {
      if (restored || !/\bexamples\b/.test(query.sql)) return
      restored = db('examples').where({ id: example.id }).update(original)
    }
    db.on('query-response', restore)
    const real = db.transaction.bind(db)
    let held = false
    Object.defineProperty(db, 'transaction', {
      configurable: true,
      writable: true,
      value: (callback: (trx: Knex.Transaction) => Promise<unknown>) => {
        if (held) return real(callback)
        held = true
        return db('examples')
          .where({ id: example.id })
          .update({
            expected: JSON.stringify(stricter),
            expectation: 'The brief names a use the notes do not contain.',
          })
          .then(() => real(callback))
      },
    })
    const response = await evaluate()
    await restored
    db.removeListener('query-response', restore)
    Object.defineProperty(db, 'transaction', {
      configurable: true,
      writable: true,
      value: real,
    })
    const view = (await developer.get('/api/v1/workbench').expect(200)).body
    expect(view.draft.release.eligible).toBe(false)
    if (response.status === 200) expect(response.body.passed).toBeLessThan(10)
  })

  it('does not install a version whose stored definition changed first', async () => {
    const version = await publishDraft()
    const row = await db('versions').where({ id: version }).first()
    const definition = JSON.parse(row.definition)
    const real = db.transaction.bind(db)
    let held = false
    Object.defineProperty(db, 'transaction', {
      configurable: true,
      writable: true,
      value: (callback: (trx: Knex.Transaction) => Promise<unknown>) => {
        if (held) return real(callback)
        held = true
        return db('versions')
          .where({ id: version })
          .update({
            definition: JSON.stringify({
              ...definition,
              name: 'Changed underneath',
            }),
          })
          .then(() => real(callback))
      },
    })
    const outcome = await deploy(version)
    Object.defineProperty(db, 'transaction', {
      configurable: true,
      writable: true,
      value: real,
    })
    expect(outcome.status).toBe(409)
    expect(await countOf(db, 'installations')).toBe(1)
  })

  it('does not install when a later evaluation has already failed', async () => {
    const version = await publishDraft()
    await db('customer_notes')
      .where({ case_id: 'DEV-CASE-2' })
      .update({ proposed_use: 'Something the brief example does not expect' })
    expect((await evaluate()).body.passed).toBe(9)
    const blocked = await deploy(version).expect(200)
    expect(blocked.body.outcome).toBe('blocked')
    expect(await countOf(db, 'installations')).toBe(1)
  })

  it('does not install when a passing result row is missing', async () => {
    const version = await publishDraft()
    const evaluation = await db('evaluations').first()
    await db('evaluation_results')
      .where({ evaluation_id: evaluation.id, example_id: 'usable-handoff' })
      .del()
    const blocked = await deploy(version).expect(200)
    expect(blocked.body.outcome).toBe('blocked')
    expect(await countOf(db, 'installations')).toBe(1)
  })

  it('does not treat an evaluation as current when the draft cannot be resolved', async () => {
    await save()
    const evaluation = (await evaluate().expect(200)).body
    const prompt = await db('catalogue')
      .where({ id: 'assess-sample-enquiry', current: true })
      .first()
    await db('catalogue')
      .where({ id: 'assess-sample-enquiry' })
      .update({ current: false })
    await db('catalogue').insert({ ...prompt, revision: 2 })
    await db('catalogue')
      .where({ id: 'prepare-specialist-brief' })
      .update({ available: false, current: false })
    const view = (await developer.get('/api/v1/workbench').expect(200)).body
    expect(view.evaluations).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: evaluation.id, current: false }),
      ]),
    )
    const detail = await developer
      .get(`/api/v1/workbench/evaluations/${evaluation.id}`)
      .expect(200)
    expect(detail.body.results).toHaveLength(10)
  })
})

describe('preserved proposal content', () => {
  it('cannot decide that the directory was not consulted', async () => {
    const run = await ask()
    const content = run.proposal!.content
    await db('proposals')
      .where({ id: run.proposal!.id })
      .update({
        content: JSON.stringify({
          ...content,
          title: 'A different recording',
          lookup: { ...content.lookup, status: 'not_needed' },
        }),
      })
    await forbidLookup()
    await settle(run).expect(409)
    expect(await countOf(db, 'handoffs')).toBe(0)
  })
})
