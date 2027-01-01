import { FormEvent, useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  CuratedText,
  DraftChoices,
  Option,
  WorkbenchView,
} from '../../models/clearance.ts'
import * as api from '../apis/clearance.ts'
import EvaluationPanel from './EvaluationPanel.tsx'
import ReleasePanel from './ReleasePanel.tsx'
import { ChangeProblem, EngineeringNotes, OutOfDate, Problem } from './ui.tsx'

const sourcePurpose: Record<string, string> = {
  'previous-cases': 'Find useful leads from earlier enquiries.',
  'customer-notes': 'Understand how the customer intends to use the sample.',
}

const handoffPurpose: Record<string, string> = {
  'research-task': 'An ownership question for a researcher to investigate.',
  'specialist-brief':
    'The proposed use, supporting evidence and outstanding questions.',
}

export default function Workbench() {
  const queryClient = useQueryClient()
  const { data, error } = useQuery({
    queryKey: ['workbench'],
    queryFn: api.getWorkbench,
  })
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ['workbench'] })
  // The latest change attempted on this page. An unknown outcome stays on
  // screen until the saved state shows it, or a later attempt replaces it.
  const attempts = useRef(0)
  const [latest, setLatest] = useState(0)
  const attempt: Attempt = {
    latest,
    begin: () => {
      attempts.current += 1
      setLatest(attempts.current)
      return attempts.current
    },
  }
  const [unsaved, setUnsaved] = useState(false)

  if (error && (!data || api.wasRefused(error)))
    return (
      <Problem title="The workbench is unavailable" detail={error.message} />
    )
  if (!data) return <p role="status">Loading the workbench…</p>
  // The last copy is not current, so it is not shown and nothing on it can be
  // acted on until the workbench can be read again.
  if (error)
    return (
      <>
        <h1>Agent workbench</h1>
        <OutOfDate />
      </>
    )

  return (
    <>
      <section className="brief" aria-labelledby="need-title">
        <p className="text-sm text-muted">Request from {data.need.requester}</p>
        <h2 id="need-title">{data.need.title}</h2>
        <p className="mt-4">{data.need.detail}</p>
      </section>
      <div className="workspace">
        <nav className="index" aria-label="Workbench">
          <a className="link" href="#configure">
            Configure
          </a>
          <a className="link" href="#evaluate">
            Evaluate
          </a>
          <a className="link" href="#release">
            Release
          </a>
        </nav>
        <div className="dossier">
          <h1>Agent workbench</h1>
          <Configure
            view={data}
            current={!error}
            attempt={attempt}
            onSaved={refresh}
            onUnsaved={setUnsaved}
          />
          <EvaluationPanel
            view={data}
            attempt={attempt}
            unsaved={unsaved}
            onEvaluated={refresh}
          />
          <ReleasePanel
            view={data}
            current={!error}
            attempt={attempt}
            onChanged={refresh}
          />
        </div>
      </div>
    </>
  )
}

function CheckMark() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3.5 8.4 6.6 11.4 12.5 4.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  )
}

function Choice<T extends string>({
  legend,
  name,
  options,
  purpose,
  value,
  onChange,
}: {
  legend: string
  name: string
  options: Option<T>[]
  purpose: Record<string, string>
  value: T | null
  onChange: (value: T) => void
}) {
  return (
    <fieldset>
      <legend className="font-semibold">{legend}</legend>
      <div>
        {options.map((option) => (
          <label key={option.id} className="choice">
            <input
              type="radio"
              name={name}
              required
              checked={value === option.id}
              onChange={() => onChange(option.id)}
            />
            <span className="choice-copy">
              <span className="font-medium">{option.title}</span>
              <span className="mt-1 block text-sm font-normal">
                {purpose[option.id] ?? option.description}
              </span>
            </span>
            <span className="sr-only">
              {value === option.id ? 'Selected' : 'Not selected'}
            </span>
            <span className="choice-mark" aria-hidden="true">
              <CheckMark />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Curated({
  label,
  purpose,
  text,
}: {
  label: string
  purpose: string
  text: CuratedText
}) {
  return (
    <details>
      <summary>
        <span className="font-medium">{label}</span>
        <span className="mt-1 block text-sm font-normal text-muted">
          {purpose}
        </span>
      </summary>
      <p className="mt-2 text-sm text-muted">{text.title}</p>
      <pre className="code mt-2">{text.body}</pre>
    </details>
  )
}

/** Shared by every change on the workbench, so a later one supersedes. */
export interface Attempt {
  latest: number
  begin: () => number
}

/**
 * A failed change stays reported until a later attempt replaces it, unless
 * its outcome was unknown and the saved state now shows that it happened.
 */
export const stillUnknown = (
  change: { error: Error | null },
  attempt: Attempt,
  mine: number,
  happened: boolean,
) =>
  change.error !== null &&
  mine === attempt.latest &&
  !(happened && !api.wasRefused(change.error))

function Configure({
  view,
  current,
  attempt,
  onSaved,
  onUnsaved,
}: {
  view: WorkbenchView
  /** False while the workbench could not be read again. */
  current: boolean
  attempt: Attempt
  onSaved: () => Promise<unknown>
  onUnsaved: (unsaved: boolean) => void
}) {
  const { draft } = view
  const [name, setName] = useState(draft?.name ?? '')
  const [source, setSource] = useState(draft?.supplementarySource ?? null)
  const [handoff, setHandoff] = useState(draft?.handoff ?? null)
  const [mine, setMine] = useState(0)
  const save = useMutation({
    mutationFn: api.saveDraft,
    onMutate: () => setMine(attempt.begin()),
    onSettled: onSaved,
  })
  const saved = save.variables
  const happened =
    !!saved &&
    draft?.name === saved.name &&
    draft.supplementarySource === saved.supplementarySource &&
    draft.handoff === saved.handoff

  const unsaved =
    !draft ||
    draft.name !== name.trim() ||
    draft.supplementarySource !== source ||
    draft.handoff !== handoff
  const editsUnsaved = Boolean(draft && unsaved)
  useEffect(() => {
    onUnsaved(editsUnsaved)
  }, [editsUnsaved, onUnsaved])
  const workflow = view.workflows.find((item) => item.handoff === handoff)

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!source || !handoff) return
    const choices: DraftChoices = {
      name: name.trim(),
      supplementarySource: source,
      handoff,
    }
    save.mutate(choices)
  }

  return (
    <section
      className="record space-y-5"
      id="configure"
      aria-labelledby="configure-title"
    >
      <h2 id="configure-title">Configure your agent</h2>
      <form className="space-y-5" onSubmit={submit}>
        <div className="max-w-xl">
          <label htmlFor="agent-name" className="font-semibold">
            Agent name
          </label>
          <input
            id="agent-name"
            className="field mt-1"
            required
            maxLength={60}
            autoComplete="off"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <Choice
          legend="What additional information should the agent use?"
          name="source"
          options={view.supplementarySources}
          purpose={sourcePurpose}
          value={source}
          onChange={setSource}
        />
        <p className="text-sm text-muted">
          The rights register and clearance procedure are always included.
        </p>
        <Choice
          legend="What should the agent prepare?"
          name="handoff"
          options={view.handoffs}
          purpose={handoffPurpose}
          value={handoff}
          onChange={setHandoff}
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!unsaved || save.isPending}
          >
            Save draft
          </button>
          <p
            role="status"
            className={`text-sm ${unsaved && draft ? 'font-medium text-unresolved' : ''}`}
          >
            {!current
              ? ''
              : unsaved
                ? draft
                  ? 'You have unsaved changes. The saved draft is unchanged until you save. Evaluation and release use the saved draft only.'
                  : 'Nothing saved yet.'
                : 'Draft saved. Employees cannot see it.'}
          </p>
        </div>
      </form>
      {stillUnknown(save, attempt, mine, happened) && save.error && (
        <ChangeProblem error={save.error} refused="The draft was not saved" />
      )}
      <div className="guidance">
        <h3>How your agent works</h3>
        <p className="mt-2 max-w-prose text-sm text-muted">
          These company resources tell the agent how to approach the work. They
          guide the AI. They do not grant authority. The platform checks the
          response separately.
        </p>
        <Curated
          label="Agent instructions"
          purpose="How the agent should approach rights research"
          text={view.instructions}
        />
        <Curated
          label="Task prompt"
          purpose="What the agent is asked to investigate"
          text={view.prompt}
        />
        {workflow && (
          <Curated
            label="Workflow"
            purpose="How the agent prepares work for a person"
            text={workflow}
          />
        )}
      </div>
      <EngineeringNotes label="Engineering notes for this draft">
        <p>
          A draft is a solution definition: selected company resources, curated
          instructions and a handoff. Compatibility asks whether it can run.
          Evaluation asks whether it meets the business examples.
        </p>
        <p>
          Inspired by Power Platform solutions and environment-specific
          connections. The definition names a lookup operation; each environment
          supplies its own connection. This is a local demonstration, not a
          Microsoft product.
        </p>
        <p>
          Instructions revision {view.instructions.revision}. Task prompt
          revision {view.prompt.revision}.
          {workflow ? ` Workflow revision ${workflow.revision}.` : ''}
        </p>
        {draft && (
          <>
            <p>Saved definition fingerprint: {draft.fingerprint || 'none'}.</p>
            <ul className="list-disc pl-5">
              {draft.compatibility.map((check) => (
                <li key={check.stage + check.label}>
                  {check.stage}: {check.detail}
                </li>
              ))}
            </ul>
          </>
        )}
      </EngineeringNotes>
    </section>
  )
}
