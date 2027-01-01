import { ReactNode, useEffect, useRef } from 'react'
import type {
  CheckResult,
  EvidenceItem,
  Finding,
  FindingStatus,
  Handoff,
  HandoffContent,
  Lead,
  LookupResult,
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

const findingWash: Record<FindingStatus, string> = {
  confirmed: 'finding-confirmed',
  unresolved: 'finding-unresolved',
  conflicting: 'finding-conflicting',
}

function FindingMark({ status }: { status: FindingStatus }) {
  if (status === 'confirmed')
    return (
      <span
        className="finding-mark border-confirmed text-confirmed"
        aria-hidden
      >
        <svg viewBox="0 0 16 16">
          <path
            d="M3.5 8.4 6.6 11.4 12.5 4.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </span>
    )
  return (
    <span
      className={`finding-mark ${status === 'conflicting' ? 'border-conflict text-conflict' : 'border-unresolved text-unresolved'}`}
      aria-hidden
    >
      {status === 'conflicting' ? '!' : '?'}
    </span>
  )
}

export function PermissionPosition() {
  return (
    <div className="permission">
      <p className="flex items-start gap-2 font-medium text-unresolved">
        <span
          className="finding-mark mt-0.5 border-unresolved text-unresolved"
          aria-hidden
        >
          ?
        </span>
        Permission to sample: not granted
      </p>
      <p className="mt-1 text-sm text-muted">
        Nothing on this page can grant permission.
      </p>
    </div>
  )
}

export function RightsFindings({
  findings,
  scope,
  heading = 'Rights findings',
  note,
}: {
  findings: Finding[]
  scope?: string | null
  heading?: string
  note?: string
}) {
  if (findings.length === 0) return null
  return (
    <section>
      <h3>{heading}</h3>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {findings.map((finding) => (
          <article
            key={finding.right}
            className={`finding ${findingWash[finding.status]}`}
          >
            <p className="text-sm text-muted">
              {finding.right === 'recording'
                ? 'Sound recording'
                : 'Composition'}
            </p>
            <p
              className={`mt-2 flex items-center gap-2 font-medium ${statusStyle[finding.status]}`}
            >
              <FindingMark status={finding.status} />
              {statusLabel[finding.status]}
            </p>
            <p className="mt-3 font-semibold">
              {finding.holder ?? 'No confirmed holder'}
            </p>
            <p className="mt-1">
              <Sources refs={finding.sources} scope={scope} />
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}

export function LeadsBlock({
  leads,
  lookup,
  scope,
}: {
  leads: Lead[]
  lookup?: LookupResult | null
  scope?: string | null
}) {
  if (leads.length === 0 && !lookup) return null
  return (
    <section className="record space-y-3">
      <h3>Leads to investigate</h3>
      {leads.length === 0 ? (
        <p className="text-muted">None</p>
      ) : (
        <ul className="space-y-4">
          {leads.map((lead) => (
            <li
              key={lead.party}
              className="flex flex-wrap items-start justify-between gap-3"
            >
              <div>
                <p className="font-semibold">{lead.party}</p>
                <Sources refs={lead.sources} scope={scope} />
              </div>
              <span className="lead-only">Lead only</span>
            </li>
          ))}
        </ul>
      )}
      {lookup && (
        <div>
          <Simulated>external service</Simulated>
          <p className="mt-1">{lookup.detail}</p>
        </div>
      )}
    </section>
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
      <div className="mb-4">
        <RightsFindings
          findings={[content.recording, content.composition]}
          scope={scope}
        />
      </div>
      <LeadsBlock leads={content.leads} lookup={content.lookup} scope={scope} />
      <div className="record">
        <h3>Outstanding questions</h3>
        <ul className="mt-2 list-disc pl-5">
          {content.openQuestions.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
