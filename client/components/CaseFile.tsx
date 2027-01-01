import { FormEvent, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import type {
  CaseView,
  ProposalStatus,
  SavedHandoff,
  RunView,
} from '../../models/clearance.ts'
import * as api from '../apis/clearance.ts'
import { operationalHistory, operationalVersion } from '../presentation.ts'
import RunResult from './RunResult.tsx'
import {
  ChangeProblem,
  EngineeringNotes,
  formatTime,
  Evidence,
  HandoffPreview,
  LeadsBlock,
  handoffLabel,
  OutOfDate,
  PermissionPosition,
  Problem,
  RightsFindings,
  sourceLabel,
} from './ui.tsx'

const proposalState: Record<ProposalStatus, string> = {
  pending: 'awaiting your review',
  confirmed: 'saved',
  declined: 'declined',
  stale: 'out of date',
}

const runState = (run: RunView) =>
  run.proposal ? proposalState[run.proposal.status] : 'no work proposed'

export default function CaseFile() {
  const { id = '' } = useParams()
  const { data, error, dataUpdatedAt } = useQuery({
    queryKey: ['case', id],
    queryFn: () => api.getCase(id),
  })
  // What the server returned for a change the case could not then be reread
  // for. Each result stands in only until a later successful read.
  const [returned, setReturned] = useState<{
    runs: { run: RunView; at: number }[]
    saved: { item: SavedHandoff; at: number }[]
  }>({ runs: [], saved: [] })
  const file = useMemo(() => {
    if (!data) return data
    const runsHeld = returned.runs.filter((item) => item.at > dataUpdatedAt)
    const savedHeld = returned.saved.filter((item) => item.at > dataUpdatedAt)
    if (runsHeld.length === 0 && savedHeld.length === 0) return data
    const held = runsHeld.map((item) => item.run)
    const runs = [
      ...held.filter((run) => !data.runs.some((known) => known.id === run.id)),
      ...data.runs,
    ]
    return {
      ...data,
      runs: runs.map((run) => held.find((item) => item.id === run.id) ?? run),
      savedWork: [
        ...data.savedWork,
        ...savedHeld
          .map((item) => item.item)
          .filter(
            (item) => !data.savedWork.some((known) => known.id === item.id),
          ),
      ],
    }
  }, [data, dataUpdatedAt, returned])

  if (error && (!data || api.wasRefused(error)))
    return <Problem title="This case is unavailable" detail={error.message} />
  if (!file) return <p role="status">Loading the case…</p>
  return (
    <>
      {error && <OutOfDate />}
      <OpenCase
        key={file.id}
        file={file}
        current={!error}
        onReturned={(run, saved) => {
          const at = Date.now()
          setReturned((known) => ({
            runs: [
              { run, at },
              ...known.runs.filter((item) => item.run.id !== run.id),
            ],
            saved: saved
              ? [
                  { item: saved, at },
                  ...known.saved.filter((item) => item.item.id !== saved.id),
                ]
              : known.saved,
          }))
        }}
      />
    </>
  )
}

function OpenCase({
  file,
  current,
  onReturned,
}: {
  file: CaseView
  /** False while the case could not be read again. */
  current: boolean
  onReturned: (run: RunView, saved?: SavedHandoff) => void
}) {
  const queryClient = useQueryClient()
  const [enquiry, setEnquiry] = useState(file.enquiry)
  const [agentId, setAgentId] = useState<string | null>(null)
  const [runId, setRunId] = useState<string | null>(null)

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ['case', file.id] })
  // How many investigations the case showed when this attempt began. A later
  // successful read that contains a new one has shown the outcome.
  const [runsBefore, setRunsBefore] = useState(0)
  const investigate = useMutation({
    mutationFn: api.investigate,
    onMutate: () => {
      setRunsBefore(file.runs.length)
    },
    onSettled: async (run) => {
      await refresh()
      if (run) {
        onReturned(run)
        setRunId(run.id)
      }
    },
  })

  // A replaced installation disappears from the list, so fall back to a real one.
  const agent =
    file.agents.find((item) => item.id === agentId) ?? file.agents[0]
  const pendingRun = file.runs.find(
    (item) => item.proposal?.status === 'pending',
  )
  const run =
    file.runs.find((item) => item.id === runId) ?? pendingRun ?? file.runs[0]
  const pending = run?.proposal?.status === 'pending'
  const savedFirst = file.savedWork.length > 0
  const investigated = file.runs.length > 0
  const viewingSavedRun = Boolean(
    run &&
    file.savedWork.some((item) => item.runId === run.id) &&
    run.proposal?.status === 'confirmed',
  )
  const findingsOnPage =
    pending ||
    savedFirst ||
    Boolean(
      run && !viewingSavedRun && (run.proposal || run.findings.length > 0),
    )
  const savedAndHistory = (
    <>
      <section className="record" aria-labelledby="saved-title">
        <h2 id="saved-title">Work saved on this case</h2>
        {file.savedWork.length === 0 && current && (
          <p className="mt-2 text-muted">Nothing has been saved yet.</p>
        )}
        <ul className="divide-y divide-line">
          {file.savedWork.map((item, index) => {
            const savedRun = file.runs.find((entry) => entry.id === item.runId)
            const savedScope = `saved-evidence-${item.runId}`
            return (
              <li key={item.id} id={item.reference} className="space-y-4 py-4">
                <div>
                  <h3>{item.content.title}</h3>
                  <p className="mt-1 text-sm text-muted">
                    {handoffLabel[item.kind]}{' '}
                    <span className="id">{item.reference}</span>, prepared by{' '}
                    {item.agentName} {operationalVersion(item.agentVersion)},
                    confirmed by {item.createdBy} on{' '}
                    {formatTime(item.createdAt)}
                  </p>
                  <p className="mt-2 font-medium text-confirmed">
                    Saved as {item.reference}. The enquiry is still unresolved.
                  </p>
                </div>
                <RightsFindings
                  findings={[item.content.recording, item.content.composition]}
                  scope={savedRun ? savedScope : null}
                  heading="Saved rights findings"
                  note="These findings belong to the saved investigation. They have not been verified again."
                />
                {index === 0 && !pending && <PermissionPosition />}
                <LeadsBlock
                  leads={item.content.leads}
                  lookup={item.content.lookup}
                  scope={savedRun ? savedScope : null}
                />
                {savedRun && savedRun.evidence.length > 0 && (
                  <details className="record" id={savedScope}>
                    <summary className="font-semibold">
                      View supporting evidence ({savedRun.evidence.length})
                    </summary>
                    <div className="mt-3">
                      <Evidence items={savedRun.evidence} scope={savedScope} />
                    </div>
                  </details>
                )}
                <details>
                  <summary className="link text-sm">Read it</summary>
                  <div className="mt-3">
                    <HandoffPreview
                      content={item.content}
                      kind={item.kind}
                      scope={savedRun ? savedScope : null}
                    />
                    <button
                      type="button"
                      className="btn mt-3"
                      onClick={() => setRunId(item.runId)}
                    >
                      Show the investigation behind this
                    </button>
                  </div>
                </details>
              </li>
            )
          })}
        </ul>
      </section>
      <section className="record" aria-labelledby="history-title">
        <h2 id="history-title">Case history</h2>
        {file.history.length === 0 && current && (
          <p className="mt-2 text-muted">No activity yet.</p>
        )}
        <ol className="mt-2 space-y-3 text-sm">
          {file.history.map((event) => (
            <li key={event.id}>
              <p>{operationalHistory(event.summary)}</p>
              <p className="text-muted">{formatTime(event.createdAt)}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )

  function submit(event: FormEvent) {
    event.preventDefault()
    if (agent)
      investigate.mutate({ caseId: file.id, installationId: agent.id, enquiry })
  }

  return (
    <div className="workspace">
      <CaseIndex currentId={file.id} />
      <div className="dossier">
        <div>
          <h1>{file.title}</h1>
          <p className="mt-2 text-muted">by {file.artist}</p>
          <p className="id mt-2 text-muted">
            {file.id} · {file.customer} · received {formatTime(file.receivedAt)}
          </p>
          {!findingsOnPage && <PermissionPosition />}
        </div>

        {pending && run && (
          <Investigation
            file={file}
            run={run}
            current={current}
            showFindings
            showPermission
            findingsHeading="Rights findings"
            onSelect={setRunId}
            onSettled={refresh}
            onReturned={onReturned}
          />
        )}

        {savedFirst && savedAndHistory}

        {!pending && !savedFirst && run && (
          <Investigation
            file={file}
            run={run}
            current={current}
            showFindings
            showPermission
            findingsHeading="Rights findings"
            onSelect={setRunId}
            onSettled={refresh}
            onReturned={onReturned}
          />
        )}

        <form className="record space-y-4" onSubmit={submit}>
          <div>
            <label htmlFor="enquiry" className="font-semibold">
              Enquiry
            </label>
            <textarea
              id="enquiry"
              className="field mt-1"
              rows={2}
              maxLength={500}
              aria-describedby="enquiry-help"
              value={enquiry}
              onChange={(event) => setEnquiry(event.target.value)}
            />
            <p id="enquiry-help" className="mt-1 text-sm text-muted">
              Use this form: “Can we sample <em>title</em> by <em>artist</em>?”
              Include both the recording title and the artist.
            </p>
          </div>
          <fieldset>
            <legend className="font-semibold">Agent</legend>
            <div className="mt-1">
              {file.agents.map((item) => (
                <label key={item.id} className="choice">
                  <input
                    type="radio"
                    name="agent"
                    checked={item.id === agent?.id}
                    onChange={() => setAgentId(item.id)}
                  />
                  <span className="choice-copy">
                    <span className="font-medium">{item.name}</span>{' '}
                    <span className="text-sm text-muted">
                      {operationalVersion(item.versionLabel)}
                    </span>
                    <span className="mt-1 block text-sm">
                      Consults{' '}
                      {sourceLabel[item.supplementarySource].toLowerCase()},
                      prepares a {handoffLabel[item.handoff].toLowerCase()}
                    </span>
                  </span>
                  <span className="sr-only">
                    {item.id === agent?.id ? 'Selected' : 'Not selected'}
                  </span>
                  <span className="choice-mark" aria-hidden="true">
                    <svg viewBox="0 0 16 16">
                      <path
                        d="M3.5 8.4 6.6 11.4 12.5 4.6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                    </svg>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={investigate.isPending || !agent}
          >
            {investigate.isPending
              ? 'Investigating…'
              : investigated
                ? 'Run another investigation'
                : 'Investigate this enquiry'}
          </button>
        </form>

        {investigate.error && (!current || file.runs.length <= runsBefore) && (
          <ChangeProblem
            error={investigate.error}
            refused="The investigation did not run"
          />
        )}

        {!pending && savedFirst && run && (
          <Investigation
            file={file}
            run={run}
            current={current}
            showFindings={!viewingSavedRun}
            showPermission={false}
            findingsHeading="Rights findings from this investigation"
            findingsNote="This is the outcome of the investigation shown. Saved findings above are historical."
            onSelect={setRunId}
            onSettled={refresh}
            onReturned={onReturned}
          />
        )}

        {!run && current && <p>No agent has investigated this enquiry yet.</p>}

        {!savedFirst && savedAndHistory}

        <div className="record">
          <EngineeringNotes label="Engineering notes for this case">
            <p>
              Inspired by a model-driven case record with a separate approval
              step: the agent prepares work, and a person confirms it. This is a
              local demonstration, not a Microsoft product.
            </p>
            {file.agents.map((item) => (
              <p key={item.id}>
                {item.name}: stored version label {item.versionLabel},
                definition {item.fingerprint.slice(0, 12)}.
              </p>
            ))}
          </EngineeringNotes>
        </div>
      </div>
    </div>
  )
}

function CaseIndex({ currentId }: { currentId: string }) {
  const { data: cases } = useQuery({
    queryKey: ['cases'],
    queryFn: api.getCases,
  })

  return (
    <nav className="index" aria-label="Open enquiries">
      <p className="id">Open enquiries</p>
      <Link className="link mt-2 text-sm" to="/cases">
        All enquiries
      </Link>
      {cases?.map((item) =>
        item.id === currentId ? (
          <p key={item.id} className="index-current">
            <span className="id">{item.id}</span>
            {item.title}
          </p>
        ) : (
          <Link key={item.id} className="link" to={`/cases/${item.id}`}>
            <span className="id">{item.id}</span>
            {item.title}
          </Link>
        ),
      )}
    </nav>
  )
}

function Investigation({
  file,
  run,
  current,
  showFindings,
  showPermission,
  findingsHeading,
  findingsNote,
  onSelect,
  onSettled,
  onReturned,
}: {
  file: CaseView
  run: RunView
  current: boolean
  showFindings: boolean
  showPermission: boolean
  findingsHeading: string
  findingsNote?: string
  onSelect: (id: string) => void
  onSettled: () => Promise<unknown>
  onReturned: (run: RunView, saved?: SavedHandoff) => void
}) {
  return (
    <>
      {file.runs.length > 1 && (
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="run" className="font-medium">
            Investigation shown
          </label>
          <select
            id="run"
            className="field !w-auto max-w-full"
            value={run.id}
            onChange={(event) => onSelect(event.target.value)}
          >
            {file.runs.map((item) => (
              <option key={item.id} value={item.id}>
                {item.agentName} {operationalVersion(item.agentVersion)},{' '}
                {formatTime(item.createdAt)}
                {current ? `: ${runState(item)}` : ''}
              </option>
            ))}
          </select>
        </div>
      )}
      <RunResult
        key={run.id}
        run={run}
        savedReference={
          file.savedWork.find((item) => item.runId === run.id)?.reference
        }
        current={current}
        showFindings={showFindings}
        showPermission={showPermission}
        findingsHeading={findingsHeading}
        findingsNote={findingsNote}
        onSettled={onSettled}
        onReturned={onReturned}
      />
    </>
  )
}
