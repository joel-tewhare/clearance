// @vitest-environment jsdom
// Findings 2, 3 and 8 in docs/reviews/clearance-mvp-remediation.md. These render
// the real routes against the real server, and interfere only with the network.
import { QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Knex } from 'knex'
import { createMemoryRouter, RouterProvider } from 'react-router'
import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import createServer from '../server/server.ts'
import { countOf, openStore } from '../server/test-support.ts'
import { createQueryClient } from './queryClient.ts'
import routes from './routes.tsx'

/**
 * unsent: the server never sees the request.
 * unread: the server acts and the browser keeps its cookie, but not the reply.
 * lost: the server acts and nothing at all comes back.
 */
type Fault = 'unsent' | 'unread' | 'lost'

let db: Knex
let cookie: string
let faults: { method: string; path: RegExp; fault: Fault }[]

async function network(path: string, init: RequestInit = {}) {
  const method = init.method ?? 'GET'
  const fault = faults.find(
    (f) => f.method === method && f.path.test(path),
  )?.fault
  if (fault === 'unsent') throw new TypeError('Failed to fetch')
  const verb = method.toLowerCase() as 'get' | 'post' | 'put'
  const call = request(createServer(db))[verb](path).set('Cookie', cookie)
  const reply = await (init.body
    ? call.type('json').send(init.body as string)
    : call)
  const set = reply.headers['set-cookie']?.[0]
  if (set && fault !== 'lost') cookie = set.split(';')[0]
  if (fault) throw new TypeError('Failed to fetch')
  return new Response(JSON.stringify(reply.body), { status: reply.status })
}

beforeEach(async () => {
  db = await openStore()
  cookie = ''
  faults = []
  vi.stubGlobal('fetch', network)
  HTMLDialogElement.prototype.showModal = function show() {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close() {
    this.open = false
  }
})
afterEach(async () => {
  cleanup()
  vi.unstubAllGlobals()
  await db.destroy()
})

function open(path = '/') {
  const client = createQueryClient()
  const { queries } = client.getDefaultOptions()
  client.setDefaultOptions({ queries: { ...queries, retryDelay: 1 } })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider
        router={createMemoryRouter(routes, { initialEntries: [path] })}
      />
    </QueryClientProvider>,
  )
}
const page = () => document.body.textContent ?? ''
const shows = (text: string | RegExp) =>
  waitFor(() => expect(page()).toMatch(text), { timeout: 5000 })
const click = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }))
const unsure = /can’t tell/
/** Lets any request still in progress finish before asserting an absence. */
const settled = () => new Promise((resolve) => setTimeout(resolve, 150))

async function actAs(personaId: string) {
  await network('/api/v1/session', {
    method: 'POST',
    body: JSON.stringify({ personaId }),
  })
}

describe('a case that cannot be reread after a change', () => {
  const reread = {
    method: 'GET',
    path: /cases\/CASE-1042$/,
    fault: 'unsent' as const,
  }
  async function investigated() {
    await actAs('tomas-reid')
    open('/cases/CASE-1042')
    await click('Investigate this enquiry')
    await screen.findByRole('button', { name: 'Save research task' })
  }

  it('shows what the server said it saved', async () => {
    await investigated()
    faults = [reread]
    await click('Save research task')
    await shows('may be out of date')
    expect(page()).toContain('TASK-1042-1')
    expect(page()).toContain('Saved as TASK-1042-1')
    expect(page()).not.toContain('Nothing has been saved')
    expect(page()).not.toContain('Ready for your review')
    expect(screen.queryByRole('button', { name: /^Save/ })).toBeNull()
  })

  it('shows a decline the server accepted', async () => {
    await investigated()
    faults = [reread]
    await click('Decline')
    await shows('may be out of date')
    expect(page()).toContain('You declined this proposal')
    expect(screen.queryByRole('button', { name: 'Decline' })).toBeNull()
  })

  it('shows an investigation the server returned', async () => {
    await actAs('tomas-reid')
    open('/cases/CASE-1042')
    await screen.findByRole('button', { name: 'Investigate this enquiry' })
    faults = [reread]
    await click('Investigate this enquiry')
    await shows('may be out of date')
    expect(page()).toContain('Northline Records')
    expect(page()).not.toContain('No agent has investigated')
  })

  it('claims nothing about saved work when the reply is lost too', async () => {
    await investigated()
    faults = [reread, { method: 'POST', path: /confirm$/, fault: 'lost' }]
    await click('Save research task')
    await shows(unsure)
    await shows('may be out of date')
    expect(page()).not.toContain('Nothing has been saved')
    expect(page()).not.toContain('Ready for your review')

    faults = []
    await click('Save research task')
    await shows('Saved as TASK-1042-1')
    expect(page()).not.toMatch(unsure)
    expect(await countOf(db, 'handoffs')).toBe(1)
  })

  it('does not carry an old count back to the list of cases', async () => {
    await actAs('tomas-reid')
    open('/cases')
    await userEvent.click(
      await screen.findByRole('link', { name: /Midnight Avenue/ }),
    )
    await click('Investigate this enquiry')
    await click('Save research task')
    await shows('Saved as TASK-1042-1')
    faults = [{ method: 'GET', path: /cases$/, fault: 'unsent' }]
    await userEvent.click(screen.getByRole('link', { name: 'All enquiries' }))
    await shows('could not be loaded')
    expect(page()).not.toContain('No work saved')
  })
})

describe('an uncertain change of role', () => {
  const role = (fault: Fault) => [{ method: 'POST', path: /session$/, fault }]

  it('continues from the entrance once the role is known to be active', async () => {
    open()
    faults = role('unread')
    await click('Open case files')
    await shows('Open sample enquiries')
    expect(page()).not.toMatch(unsure)
  })

  it.each(['unsent', 'lost'] as const)(
    'is reported at the entrance when the request is %s',
    async (fault) => {
      open()
      faults = role(fault)
      await click('Open case files')
      await shows(unsure)
    },
  )

  it('is reported where a page belongs to another role', async () => {
    open('/build')
    faults = role('lost')
    await click(/Continue as Priya/)
    await shows(unsure)
    faults = []
    await click(/Continue as Priya/)
    await shows('Agent workbench')
    expect(page()).not.toMatch(unsure)
  })

  it('does not leave the old role on screen after a switch', async () => {
    await actAs('priya-raman')
    open('/build')
    await shows('Agent workbench')
    faults = role('lost')
    await click(/Switch to Tomás/)
    await shows('belongs to another role')
    // The old role is no longer shown as active. With no session, the page
    // offers the role it needs, which is Priya's.
    expect(document.querySelector('header')?.textContent).not.toContain(
      'Priya Raman, solution developer',
    )
  })
})

describe('an uncertain reset', () => {
  const composed = async () => {
    await actAs('priya-raman')
    await network('/api/v1/workbench/draft', {
      method: 'PUT',
      body: JSON.stringify({
        name: 'Brief Builder',
        supplementarySource: 'customer-notes',
        handoff: 'specialist-brief',
      }),
    })
    open('/build')
    await shows('Draft saved')
  }
  const reset = async (fault: Fault) => {
    faults = [{ method: 'POST', path: /reset$/, fault }]
    await click('Reset demonstration')
    await click('Reset everything')
  }

  it.each(['unread', 'lost'] as const)(
    'removes the old work from view when the reply is %s',
    async (fault) => {
      await composed()
      await reset(fault)
      await shows('Use an Agent')
      expect(page()).not.toContain('Draft saved')
      expect(page()).not.toMatch(unsure)
      expect(await countOf(db, 'drafts')).toBe(0)
    },
  )

  it('keeps the work and says it cannot tell when nothing arrived', async () => {
    await composed()
    await reset('unsent')
    await shows(unsure)
    expect(page()).toContain('Draft saved')
  })
})

describe('an uncertain change on the workbench', () => {
  const lose = (path: RegExp, method = 'POST') => {
    faults = [{ method, path, fault: 'lost' }]
  }
  async function compose() {
    await actAs('priya-raman')
    open('/build')
    await userEvent.type(await screen.findByLabelText('Agent name'), 'Builder')
    await userEvent.click(screen.getByLabelText(/^Customer notes/))
    await userEvent.click(screen.getByLabelText(/^Specialist brief/))
  }

  it('is no longer uncertain once the saved state shows it', async () => {
    await compose()
    lose(/draft$/, 'PUT')
    await click('Save draft')
    await shows('Draft saved')
    await settled()
    expect(page()).not.toMatch(unsure)

    lose(/evaluations$/)
    await click('Evaluate saved draft')
    await shows('10 of 10 examples passed')
    await settled()
    expect(page()).not.toMatch(unsure)

    lose(/versions$/)
    await click('Publish agent')
    await shows('already published as v1')
    await settled()
    expect(page()).not.toMatch(unsure)

    lose(/deployments$/)
    await click('Deploy to Production')
    await screen.findByRole('button', { name: 'Installed' })
    await settled()
    expect(page()).not.toMatch(unsure)
  }, 15_000)

  it('stays uncertain until then, but not past the next attempt', async () => {
    await compose()
    faults = [{ method: 'PUT', path: /draft$/, fault: 'unsent' }]
    await click('Save draft')
    await shows(unsure)
    faults = []
    await click('Save draft')
    await shows('Draft saved')
    faults = [{ method: 'POST', path: /evaluations$/, fault: 'unsent' }]
    await click('Evaluate saved draft')
    await shows(unsure)
    faults = []
    await userEvent.type(screen.getByLabelText('Agent name'), ' two')
    await click('Save draft')
    await shows('Draft saved')
    await settled()
    expect(page()).not.toMatch(unsure)
  }, 15_000)

  it('does not describe unread state as current', async () => {
    await compose()
    faults = [{ method: 'GET', path: /workbench$/, fault: 'unsent' }]
    await click('Save draft')
    await shows('may be out of date')
    expect(await countOf(db, 'drafts')).toBe(1)
    expect(page()).not.toContain('Nothing saved yet')
    expect(page()).not.toContain('Save and evaluate a draft first')
    expect(page()).not.toContain('No versions published yet')
  })

  it('does not keep offering publication from a copy it could not refresh', async () => {
    await compose()
    await click('Save draft')
    await shows('Draft saved')
    await click('Evaluate saved draft')
    await shows('10 of 10 examples passed')
    faults = [{ method: 'GET', path: /workbench$/, fault: 'unsent' }]
    await click('Publish agent')
    await shows('may be out of date')
    expect(page()).not.toContain('It can be published')
    expect(screen.queryByRole('button', { name: 'Publish agent' })).toBeNull()
    expect(await countOf(db, 'versions')).toBe(1)
  })

  it('does not keep offering deployment from a copy it could not refresh', async () => {
    await compose()
    await click('Save draft')
    await shows('Draft saved')
    await click('Evaluate saved draft')
    await shows('10 of 10 examples passed')
    await click('Publish agent')
    await shows('already published as v1')
    faults = [{ method: 'GET', path: /workbench$/, fault: 'unsent' }]
    await click('Deploy to Production')
    await shows('may be out of date')
    expect(page()).not.toContain('Deploy to Production')
    expect(
      screen.queryByRole('button', { name: 'Deploy to Production' }),
    ).toBeNull()
    expect(await countOf(db, 'installations')).toBe(2)
  })
})

describe('a confirmed proposal after a later failed read', () => {
  it('is not shown as awaiting review again', async () => {
    await actAs('tomas-reid')
    open('/cases/CASE-1042')
    await click('Investigate this enquiry')
    await screen.findByRole('button', { name: 'Save research task' })
    faults = [{ method: 'POST', path: /confirm$/, fault: 'lost' }]
    await click('Save research task')
    await shows('Saved as TASK-1042-1')
    faults = [{ method: 'GET', path: /cases\/CASE-1042$/, fault: 'unsent' }]
    await click('Run another investigation')
    await shows('may be out of date')
    expect(page()).toContain('TASK-1042-1')
    const earlier = screen.getByLabelText('Investigation shown')
    await userEvent.selectOptions(
      earlier,
      [...(earlier as HTMLSelectElement).options].find(
        (option) =>
          option !== (earlier as HTMLSelectElement).selectedOptions[0],
      )!.value,
    )
    expect(page()).toContain('Saved as TASK-1042-1')
    expect(
      screen.queryByRole('button', { name: 'Save research task' }),
    ).toBeNull()
  })
})

describe('a session that cannot be read after reset', () => {
  it('does not keep the previous role on screen', async () => {
    await actAs('priya-raman')
    open('/build')
    await shows('Agent workbench')
    faults = [
      { method: 'POST', path: /reset$/, fault: 'lost' },
      { method: 'GET', path: /session$/, fault: 'unsent' },
    ]
    await click('Reset demonstration')
    await click('Reset everything')
    await shows('could not be read')
    expect(page()).not.toContain('Priya Raman, solution developer')
    expect(page()).not.toContain('Agent workbench')
  })
})

describe('a reset that never arrived', () => {
  it('is not treated as done merely because no role is active', async () => {
    await actAs('priya-raman')
    await network('/api/v1/workbench/draft', {
      method: 'PUT',
      body: JSON.stringify({
        name: 'Brief Builder',
        supplementarySource: 'customer-notes',
        handoff: 'specialist-brief',
      }),
    })
    await db('sessions').del()
    cookie = ''
    open('/cases')
    faults = [{ method: 'POST', path: /reset$/, fault: 'unsent' }]
    await click('Reset demonstration')
    await click('Reset everything')
    await shows(unsure)
    expect(await countOf(db, 'drafts')).toBe(1)
  })
})
