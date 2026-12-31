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
import { operationalVersion } from '../presentation.ts'
import {
  ChangeProblem,
  Checks,
  EngineeringNotes,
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

function FindingRow({ finding, scope }: { finding: Finding; scope: string }) {
  const recording = finding.right === 'recording'
  return (
    <tr>
      <th scope="row" data-label="Subject">
        {recording ? 'Recording' : 'Composition'}
      </th>
      <td data-label="Finding">{finding.holder ?? 'No confirmed holder'}</td>
      <td data-label="Status">
        <StatusTag status={finding.status} />
      </td>
      <td data-label="Source">
        <Sources refs={finding.sources} scope={scope} />
      </td>
    </tr>
  )
}

function handoffHeading(kind: SavedHandoff['kind'], status: ProposalStatus) {
  const label = handoffLabel[kind].toLowerCase()
  if (status === 'confirmed') return `Saved ${label}`
  if (status === 'declined') return `Declined ${label}`
  if (status === 'stale') return `Out-of-date ${label}`
  return `Proposed ${label}`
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
  const pending = proposal?.status === 'pending'

  return (
    <section className="space-y-5" aria-labelledby="run-title">
      <div role="status">
        <h2 id="run-title">
          {proposal && (proposal.status !== 'pending' || !current)
            ? proposal.status === 'confirmed'
              ? 'Saved work from this investigation'
              : 'Investigation result'
            : outcomeTitle[run.outcome]}
        </h2>
        <p className="max-w-prose">
          {proposal?.status === 'confirmed'
            ? 'This investigation was saved on the case. The enquiry itself is still unresolved.'
            : run.message}
        </p>
        <p className="mt-1 text-sm text-muted">
          {run.agentName} {operationalVersion(run.agentVersion)}, asked “
          {run.enquiry}”
        </p>
      </div>

      {!proposal && run.findings.length > 0 && (
        <table className="ledger">
          <thead>
            <tr>
              <th>Subject</th>
              <th>Finding</th>
              <th>Status</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            {run.findings.map((finding) => (
              <FindingRow key={finding.right} finding={finding} scope={scope} />
            ))}
          </tbody>
        </table>
      )}

      <div className="grid items-start gap-8 lg:grid-cols-[3fr_2fr]">
        <div>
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
            <section className="record space-y-4" aria-labelledby="proposal">
              <div>
                <p className="text-sm text-muted">
                  {handoffHeading(proposal.kind, proposal.status)}
                </p>
                <h3 id="proposal" className="text-lg">
                  {proposal.content.title}
                </h3>
              </div>
              {proposal.status !== 'confirmed' && (
                <HandoffPreview
                  content={proposal.content}
                  kind={proposal.kind}
                  scope={scope}
                />
              )}
              {proposal.status === 'confirmed' && (
                <p>
                  The saved {handoffLabel[proposal.kind].toLowerCase()} is
                  listed with the work on this case.
                </p>
              )}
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
            <details className="record">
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

        <div>
          {!proposal && run.lookup && (
            <section className="record space-y-2">
              <h3>Rights-holder directory</h3>
              <Simulated>external service</Simulated>
              <p>{run.lookup.detail}</p>
            </section>
          )}
          {run.evidence.length > 0 && (
            <details className="record" id={scope}>
              <summary className="font-semibold">
                Evidence consulted ({run.evidence.length})
              </summary>
              <div className="mt-3">
                <Evidence items={run.evidence} scope={scope} />
              </div>
            </details>
          )}
        </div>
      </div>

      <EngineeringNotes label="Engineering notes for this investigation">
        <p>
          This investigation used the installed agent definition. Recording and
          composition stay separate. A directory result is a lead, not confirmed
          ownership.
        </p>
        <p>
          Inspired by environment-separated business applications: the employee
          sees Production work, while the definition was released from
          Development. This is a local demonstration, not a Microsoft product.
        </p>
        <p>
          Stored version label: {run.agentVersion}. Outcome: {run.outcome}.
          {run.stage ? ` Stage: ${run.stage}.` : ''}
        </p>
        {run.checks.length > 0 && (
          <ul className="list-disc pl-5">
            {run.checks.map((check) => (
              <li key={check.stage + check.label}>
                {check.stage}: {check.detail}
              </li>
            ))}
          </ul>
        )}
        {pending && (
          <p>
            Confirmation rechecks the saved proposal against current case
            evidence before any work is written.
          </p>
        )}
      </EngineeringNotes>
    </section>
  )
}
