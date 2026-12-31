// @vitest-environment jsdom
// Findings 2 and 8 in docs/reviews/clearance-mvp.md.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type {
  HandoffContent,
  ProposalStatus,
  RunView,
} from '../../models/clearance.ts'
import RunResult from './RunResult.tsx'
import { HandoffPreview } from './ui.tsx'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const content: HandoffContent = {
  title: 'Establish the missing ownership',
  recording: {
    right: 'recording',
    status: 'confirmed',
    holder: 'Northline Records',
    sources: ['REC-1'],
  },
  composition: {
    right: 'composition',
    status: 'unresolved',
    holder: null,
    sources: ['COM-1'],
  },
  leads: [{ party: 'Harbour Lane Music', sources: ['DIR-1'] }],
  proposedUse: { text: 'A four-bar chorus loop', sources: ['NOTE-1'] },
  openQuestions: ['Who represents the composition?'],
  lookup: { status: 'match', detail: 'The directory suggests someone.' },
}

const runWith = (status: ProposalStatus): RunView => ({
  id: 'run',
  outcome: 'proposed',
  code: 'proposed',
  stage: 'handoff',
  message: 'Some of this is still unknown.',
  agentName: 'Agent',
  agentVersion: 'v1',
  enquiry: 'Can we sample it?',
  findings: [],
  leads: [],
  evidence: [],
  lookup: null,
  checks: [],
  createdAt: '2026-12-31T00:00:00.000Z',
  proposal: { id: 'proposal', kind: 'research-task', status, content },
})

describe('what a confirmation will save', () => {
  it.each(['research-task', 'specialist-brief'] as const)(
    'is shown in full for a %s',
    (kind) => {
      const { container } = render(
        <HandoffPreview content={content} kind={kind} />,
      )
      for (const saved of [
        'Northline Records',
        'REC-1',
        'COM-1',
        'Harbour Lane Music',
        'DIR-1',
        'A four-bar chorus loop',
        'NOTE-1',
        'Who represents the composition?',
        'The directory suggests someone.',
      ])
        expect(container.textContent).toContain(saved)
    },
  )

  it('says a brief has no proposed use, and leaves it out of a task', () => {
    const without = { ...content, proposedUse: null }
    const brief = render(
      <HandoffPreview content={without} kind="specialist-brief" />,
    )
    expect(brief.container.textContent).toContain('Not found in the evidence')
    const task = render(
      <HandoffPreview content={without} kind="research-task" />,
    )
    expect(task.container.textContent).not.toContain('proposed use')
  })
})

describe('when saving returns an error', () => {
  /** Stands in for the case file, which rereads the case after each attempt. */
  function CaseFile({ finds }: { finds: ProposalStatus }) {
    const [status, setStatus] = useState<ProposalStatus>('pending')
    return (
      <RunResult
        run={runWith(status)}
        current
        onSettled={async () => setStatus(finds)}
        onReturned={() => {}}
      />
    )
  }
  const attempt = async (
    reply: () => Promise<Response>,
    finds: ProposalStatus,
    button = 'Save research task',
  ) => {
    vi.stubGlobal('fetch', reply)
    render(
      <QueryClientProvider client={new QueryClient()}>
        <CaseFile finds={finds} />
      </QueryClientProvider>,
    )
    await userEvent.click(screen.getByRole('button', { name: button }))
  }
  const lostReply = () => Promise.reject(new TypeError('Failed to fetch'))
  const replies = (status: number, message: string) => async () =>
    new Response(JSON.stringify({ message }), { status })

  it('says nothing was saved only when the server refused', async () => {
    await attempt(replies(409, 'The evidence changed.'), 'stale')
    expect((await screen.findByRole('alert')).textContent).toContain(
      'Nothing was saved',
    )
  })

  it.each([
    ['a lost reply', lostReply],
    ['a server error', replies(500, 'The server could not complete this.')],
  ])('does not claim an outcome after %s', async (_name, reply) => {
    await attempt(reply, 'pending')
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).not.toContain('Nothing was saved')
    expect(alert.textContent).toContain('can’t tell')
  })

  it('shows the saved state once it is known', async () => {
    await attempt(lostReply, 'confirmed')
    expect(await screen.findByText(/^Saved on this case/)).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('does not talk about saving when a decline is refused', async () => {
    await attempt(replies(409, 'Already confirmed.'), 'confirmed', 'Decline')
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).not.toContain('Nothing was saved')
  })
})
