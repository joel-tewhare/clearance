import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import type {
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
  handoffLabel,
  LeadsBlock,
  PermissionPosition,
  RightsFindings,
  Simulated,
  Sources,
} from './ui.tsx'

const outcomeTitle: Record<RunOutcome, string> = {
  proposed: 'Ready for your review',
  no_gap: 'No new work proposed',
  clarify: 'More detail needed',
  refused: 'Not something this agent can do',
  rejected: 'The AI response was rejected',
  blocked: 'The agent could not run',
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
  savedReference,
  current,
  showFindings = true,
  showPermission = true,
  findingsHeading = 'Rights findings',
  findingsNote,
  onSettled,
  onReturned,
}: {
  run: RunView
  savedReference?: string
  /** False while the case could not be read again. */
  current: boolean
  showFindings?: boolean
  showPermission?: boolean
  findingsHeading?: string
  findingsNote?: string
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
  const findings = proposal
    ? [proposal.content.recording, proposal.content.composition]
    : run.findings
  const leads = proposal ? proposal.content.leads : run.leads
  const lookup = proposal ? proposal.content.lookup : run.lookup
  const showReviewFindings =
    showFindings && findings.length > 0 && proposal?.status !== 'confirmed'

  return (
    <section className="space-y-5" aria-labelledby="run-title">
      {showFindings && (
        <div role="status">
          <h2 id="run-title">
            {proposal && (proposal.status !== 'pending' || !current)
              ? proposal.status === 'confirmed'
                ? 'Saved work from this investigation'
                : 'Investigation result'
              : outcomeTitle[run.outcome]}
          </h2>
          {proposal?.status !== 'confirmed' &&
            proposal?.status !== 'declined' && (
              <p className="max-w-prose">{run.message}</p>
            )}
          <p className="mt-1 text-sm text-muted">
            {run.agentName} {operationalVersion(run.agentVersion)}, asked “
            {run.enquiry}”
          </p>
        </div>
      )}
      {!showFindings && (
        <h2 id="run-title" className="sr-only">
          Investigation behind the saved work
        </h2>
      )}

      {showReviewFindings && (
        <>
          <RightsFindings
            findings={findings}
            scope={scope}
            heading={findingsHeading}
            note={findingsNote}
          />
          {showPermission && <PermissionPosition />}
          <LeadsBlock leads={leads} lookup={lookup} scope={scope} />
        </>
      )}

      {showFindings && !showReviewFindings && (leads.length > 0 || lookup) && (
        <LeadsBlock leads={leads} lookup={lookup} scope={scope} />
      )}

      {showFindings && run.evidence.length > 0 && (
        <details className="record" id={scope}>
          <summary className="font-semibold">
            View supporting evidence ({run.evidence.length})
          </summary>
          <div className="mt-3">
            <Evidence items={run.evidence} scope={scope} />
          </div>
        </details>
      )}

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
      {proposal && showFindings && (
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
            <>
              {(proposal.content.proposedUse ||
                proposal.kind === 'specialist-brief') && (
                <dl className="ledger">
                  <div className="border-b border-line py-2">
                    <dt className="id text-muted">Customer’s proposed use</dt>
                    <dd>
                      {proposal.content.proposedUse ? (
                        <>
                          {proposal.content.proposedUse.text}{' '}
                          <Sources
                            refs={proposal.content.proposedUse.sources}
                            scope={scope}
                          />
                        </>
                      ) : (
                        <span className="text-unresolved">
                          Not found in the evidence this agent consulted
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>
              )}
              <div>
                <h3>Outstanding questions</h3>
                <ul className="mt-2 list-disc pl-5">
                  {proposal.content.openQuestions.map((question) => (
                    <li key={question}>{question}</li>
                  ))}
                </ul>
              </div>
            </>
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
                  Saving this records internal work on the case. It contacts no
                  one and does not grant permission.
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
              {savedReference
                ? `Saved as ${savedReference}. The enquiry is still unresolved.`
                : 'Saved on this case. The enquiry is still unresolved.'}
            </p>
          )}
          {proposal.status === 'declined' && (
            <p role="status" className="font-medium">
              You declined this proposal. Nothing was saved.
            </p>
          )}
          {proposal.status === 'stale' && (
            <p role="status" className="font-medium text-unresolved">
              Something changed after this was prepared, so it cannot be saved.
              Investigate again to see where the case stands now.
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

      <EngineeringNotes label="Engineering notes for this investigation">
        <p>This investigation used the installed agent definition.</p>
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
