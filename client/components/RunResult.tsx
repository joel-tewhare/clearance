import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import type {
  Finding,
  ProposalStatus,
  RunOutcome,
  RunView,
  SavedHandoff,
} from '../../models/clearance.ts'
import * as api from '../apis/clearance.ts'
import {
  ChangeProblem,
  Checks,
  Evidence,
  HandoffPreview,
  handoffLabel,
  Simulated,
  Sources,
  StatusTag,
} from './ui.tsx'

const outcomeTitle: Record<RunOutcome, string> = {
  proposed: 'Ready for your review',
  no_gap: 'No new work proposed',
  clarify: 'More detail needed',
  refused: 'Not something this agent can do',
  rejected: 'The AI response was rejected',
  blocked: 'The agent could not run',
}

function FindingCard({ finding, scope }: { finding: Finding; scope: string }) {
  const recording = finding.right === 'recording'
  return (
    <section className="panel space-y-2">
      <h3>{recording ? 'The recording' : 'The composition'}</h3>
      <p className="text-sm text-muted">
        {recording
          ? 'The recorded performance being sampled'
          : 'The music and lyrics underneath it'}
      </p>
      <p className="text-lg">
        {finding.holder ?? 'No confirmed holder'}{' '}
        <StatusTag status={finding.status} />
      </p>
      <Sources refs={finding.sources} scope={scope} />
    </section>
  )
}

export default function RunResult({
  run,
  current,
  onSettled,
  onReturned,
}: {
  run: RunView
  /** False while the case could not be read again. */
  current: boolean
  onSettled: () => Promise<unknown>
  onReturned: (run: RunView, saved?: SavedHandoff) => void
}) {
  // What the server said this proposal became, until the case shows it.
  const [settled, setSettled] = useState<ProposalStatus | null>(null)
  const confirm = useMutation({
    mutationFn: api.confirmProposal,
    onSuccess: (saved) => {
      setSettled('confirmed')
      onReturned(
        {
          ...run,
          proposal: run.proposal && { ...run.proposal, status: 'confirmed' },
        },
        saved.handoff,
      )
    },
    onSettled,
  })
  const decline = useMutation({
    mutationFn: api.declineProposal,
    onSuccess: () => {
      setSettled('declined')
      onReturned({
        ...run,
        proposal: run.proposal && { ...run.proposal, status: 'declined' },
      })
    },
    onSettled,
  })
  const scope = `evidence-${run.id}`
  const proposal =
    run.proposal && settled && run.proposal.status === 'pending'
      ? { ...run.proposal, status: settled }
      : run.proposal
  const busy = confirm.isPending || decline.isPending
  const problem = confirm.error ?? decline.error
  // Once the outcome is known, that replaces "we can't tell".
  const nowKnown =
    problem !== null &&
    !api.wasRefused(problem) &&
    proposal !== null &&
    proposal.status !== 'pending'

  return (
    <section className="space-y-5" aria-labelledby="run-title">
      <div role="status">
        <h2 id="run-title">
          {proposal && (proposal.status !== 'pending' || !current)
            ? 'Investigation result'
            : outcomeTitle[run.outcome]}
        </h2>
        <p className="max-w-prose">{run.message}</p>
        <p className="mt-1 text-sm text-muted">
          {run.agentName} {run.agentVersion}, asked “{run.enquiry}”
        </p>
      </div>

      {run.findings.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2">
          {run.findings.map((finding) => (
            <FindingCard key={finding.right} finding={finding} scope={scope} />
          ))}
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-5">
          {problem && !nowKnown && (
            <ChangeProblem
              error={problem}
              refused={
                confirm.error
                  ? 'Nothing was saved'
                  : 'The proposal was not declined'
              }
            />
          )}
          {proposal && (
            <section className="panel space-y-4" aria-labelledby="proposal">
              <div>
                <p className="text-sm text-muted">
                  Proposed {handoffLabel[proposal.kind].toLowerCase()}
                </p>
                <h3 id="proposal" className="text-lg">
                  {proposal.content.title}
                </h3>
              </div>
              <HandoffPreview
                content={proposal.content}
                kind={proposal.kind}
                scope={scope}
              />
              {proposal.status === 'pending' && !current && (
                <p role="status" className="font-medium text-unresolved">
                  Whether this was saved is not known until the case can be read
                  again. Saving it again is safe: it can be saved only once.
                </p>
              )}
              {proposal.status === 'pending' && (
                <>
                  {current && (
                    <p className="text-sm text-muted">
                      Saving this records internal work on the case. It contacts
                      no one and does not grant permission.
                    </p>
                  )}
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={busy}
                      onClick={() => {
                        decline.reset()
                        confirm.mutate(proposal.id)
                      }}
                    >
                      Save {handoffLabel[proposal.kind].toLowerCase()}
                    </button>
                    <button
                      type="button"
                      className="btn"
                      disabled={busy}
                      onClick={() => {
                        confirm.reset()
                        decline.mutate(proposal.id)
                      }}
                    >
                      Decline
                    </button>
                  </div>
                </>
              )}
              {proposal.status === 'confirmed' && (
                <p role="status" className="font-medium text-confirmed">
                  Saved on this case. The enquiry itself is still unresolved.
                </p>
              )}
              {proposal.status === 'declined' && (
                <p role="status" className="font-medium">
                  You declined this. Nothing was saved.
                </p>
              )}
              {proposal.status === 'stale' && (
                <p role="status" className="font-medium text-unresolved">
                  Something changed after this was prepared, so it cannot be
                  saved. Investigate again to see where the case stands now.
                </p>
              )}
            </section>
          )}
          {run.checks.length > 0 && (
            <details className="panel">
              <summary className="font-semibold">
                How the AI response was checked
              </summary>
              <div className="mt-3 space-y-3">
                <Simulated>AI response</Simulated>
                <Checks checks={run.checks} />
              </div>
            </details>
          )}
        </div>

        <div className="space-y-5">
          {run.lookup && (
            <section className="panel space-y-2">
              <h3>Rights-holder directory</h3>
              <Simulated>external service</Simulated>
              <p>{run.lookup.detail}</p>
            </section>
          )}
          {run.evidence.length > 0 && (
            <section className="panel">
              <h3>Evidence consulted</h3>
              <Evidence items={run.evidence} scope={scope} />
            </section>
          )}
        </div>
      </div>
    </section>
  )
}
