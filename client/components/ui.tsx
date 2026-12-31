import { ReactNode, useEffect, useRef } from 'react'
import type {
  CheckResult,
  EvidenceItem,
  FindingStatus,
  Handoff,
  HandoffContent,
  SupplementarySource,
} from '../../models/clearance.ts'
import { wasRefused } from '../apis/clearance.ts'
import { operationalChecks } from '../presentation.ts'

export const handoffLabel: Record<Handoff, string> = {
  'research-task': 'Research task',
  'specialist-brief': 'Specialist brief',
}

export const sourceLabel: Record<SupplementarySource, string> = {
  'previous-cases': 'Previous cases',
  'customer-notes': 'Customer notes',
}

const statusStyle: Record<FindingStatus, string> = {
  confirmed: 'text-confirmed',
  unresolved: 'text-unresolved',
  conflicting: 'text-conflict',
}

const statusLabel: Record<FindingStatus, string> = {
  confirmed: 'Confirmed',
  unresolved: 'Unresolved',
  conflicting: 'Conflicting records',
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export function StatusTag({ status }: { status: FindingStatus }) {
  return (
    <span className={`status ${statusStyle[status]}`}>
      {statusLabel[status]}
    </span>
  )
}

export function Simulated({ children }: { children: ReactNode }) {
  return <span className="sim">Simulated {children}</span>
}

/** Moves focus to a problem so keyboard and screen reader users meet it first. */
export function Problem({ title, detail }: { title: string; detail: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [title, detail])

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      className="border-2 border-conflict bg-surface p-4"
    >
      <p className="font-semibold text-conflict">{title}</p>
      <p className="mt-1">{detail}</p>
    </div>
  )
}

/** Reports a failed change without claiming an outcome nobody confirmed. */
export function ChangeProblem({
  error,
  refused,
}: {
  error: Error
  refused: string
}) {
  return (
    <Problem
      title={
        wasRefused(error) ? refused : 'We can’t tell whether this was saved'
      }
      detail={error.message}
    />
  )
}

/** Shown with the last known state when it could not be read again. */
export function OutOfDate() {
  return (
    <p role="status" className="font-medium text-unresolved">
      This page could not be refreshed, so it may be out of date.
    </p>
  )
}

export function Checks({ checks }: { checks: CheckResult[] }) {
  return (
    <ul className="space-y-2 text-sm">
      {operationalChecks(checks).map((check) => (
        <li key={check.stage + check.label}>
          <span
            className={`font-semibold ${check.passed ? 'text-confirmed' : 'text-conflict'}`}
          >
            {check.passed ? 'Passed' : 'Failed'}
          </span>{' '}
          <span className="font-medium">{check.label}.</span> {check.detail}
        </li>
      ))}
    </ul>
  )
}

/** Optional reviewer layer. Closed by default so it does not lead the task. */
export function EngineeringNotes({
  label = 'Engineering notes',
  children,
}: {
  label?: string
  children: ReactNode
}) {
  return (
    <details className="notes">
      <summary className="font-medium text-ink">{label}</summary>
      <div className="mt-2 max-w-prose space-y-2">{children}</div>
    </details>
  )
}

/** Links each reference to its evidence entry when that entry is on the page. */
export function Sources({
  refs,
  scope,
}: {
  refs: string[]
  scope?: string | null
}) {
  if (refs.length === 0)
    return <span className="text-sm text-muted">No supporting record</span>
  return (
    <span className="text-sm">
      {refs.length === 1 ? 'Source: ' : 'Sources: '}
      {refs.map((ref, index) => (
        <span key={ref}>
          {index > 0 && ', '}
          {scope ? (
            <a
              className="link id"
              href={`#${scope}-${ref}`}
              onClick={() => {
                const panel = document.getElementById(scope)
                if (panel instanceof HTMLDetailsElement) panel.open = true
              }}
            >
              {ref}
            </a>
          ) : (
            <span className="id">{ref}</span>
          )}
        </span>
      ))}
    </span>
  )
}

const evidenceKind: Record<EvidenceItem['kind'], string> = {
  'rights-record': 'Rights register',
  guidance: 'Company procedure',
  'previous-case': 'Previous case, lead only',
  'customer-note': 'Customer note',
  directory: 'Directory result, lead only',
}

export function Evidence({
  items,
  scope,
}: {
  items: EvidenceItem[]
  scope: string
}) {
  if (items.length === 0)
    return <p className="text-sm text-muted">No evidence was retrieved.</p>
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li
          key={item.ref}
          id={`${scope}-${item.ref}`}
          className="py-3 target:bg-page"
        >
          <p className="id text-muted">
            {evidenceKind[item.kind]} · {item.ref}
          </p>
          <p className="font-medium">{item.title}</p>
          <p className="text-sm">{item.detail}</p>
        </li>
      ))}
    </ul>
  )
}

export function HandoffPreview({
  content,
  kind,
  scope,
}: {
  content: HandoffContent
  kind: Handoff
  scope?: string | null
}) {
  return (
    <div>
      {(content.proposedUse || kind === 'specialist-brief') && (
        <dl className="ledger">
          <div className="border-b border-line py-2">
            <dt className="id text-muted">Customer’s proposed use</dt>
            <dd>
              {content.proposedUse ? (
                <>
                  {content.proposedUse.text}{' '}
                  <Sources refs={content.proposedUse.sources} scope={scope} />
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
      <table className="ledger mb-2">
        <thead>
          <tr>
            <th>Subject</th>
            <th>Finding</th>
            <th>Status</th>
            <th>Source</th>
          </tr>
        </thead>
        <tbody>
          {[content.recording, content.composition].map((finding) => (
            <tr key={finding.right}>
              <th scope="row" data-label="Subject">
                {finding.right === 'recording' ? 'Recording' : 'Composition'}
              </th>
              <td data-label="Finding">
                {finding.holder ?? 'No confirmed holder'}
              </td>
              <td data-label="Status">
                <StatusTag status={finding.status} />
              </td>
              <td data-label="Source">
                <Sources refs={finding.sources} scope={scope} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="ledger">
        <div className="border-b border-line py-2">
          <dt className="id text-muted">Leads to check</dt>
          <dd>
            {content.leads.length === 0
              ? 'None'
              : content.leads.map((lead) => (
                  <p key={lead.party}>
                    {lead.party} <Sources refs={lead.sources} scope={scope} />
                  </p>
                ))}
          </dd>
        </div>
        <div className="border-b border-line py-2">
          <dt className="id text-muted">Directory lookup</dt>
          <dd>
            <Simulated>external service</Simulated>
            <span className="mt-1 block">{content.lookup.detail}</span>
          </dd>
        </div>
        <div className="py-2">
          <dt className="id text-muted">Still unanswered</dt>
          <dd>
            <ul className="list-disc pl-5">
              {content.openQuestions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
    </div>
  )
}
