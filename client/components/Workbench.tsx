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
import {
  ChangeProblem,
  Checks,
  EngineeringNotes,
  OutOfDate,
  Problem,
} from './ui.tsx'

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
    <div className="workspace">
      <nav className="index" aria-label="Workbench">
        <a className="link" href="#need">
          Request
        </a>
        <a className="link" href="#compose">
          Compose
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
        <section
          className="record space-y-2"
          id="need"
          aria-labelledby="need-title"
        >
          <p className="text-sm text-muted">
            Request from {data.need.requester}
          </p>
          <h2 id="need-title">{data.need.title}</h2>
          <p className="max-w-prose">{data.need.detail}</p>
        </section>
        <Compose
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
  )
}

function Choice<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string
  name: string
  options: Option<T>[]
  value: T | null
  onChange: (value: T) => void
}) {
  return (
    <fieldset>
      <legend className="font-semibold">{legend}</legend>
      <div className="mt-1">
        {options.map((option) => (
          <label key={option.id} className="choice choice-development">
            <input
              type="radio"
              name={name}
              required
              className="mt-1"
              checked={value === option.id}
              onChange={() => onChange(option.id)}
            />
            <span className="font-medium">
              {option.title}
              <span className="block text-sm font-normal">
                {option.description}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Curated({ label, text }: { label: string; text: CuratedText }) {
  return (
    <details>
      <summary>
        <span className="font-medium">{label}:</span> {text.title}
      </summary>
      <pre className="code mt-2">{text.body}</pre>
    </details>
  )
}

function joinSources(sources: string[]) {
  if (sources.length <= 1) return sources[0] ?? ''
  if (sources.length === 2) return `${sources[0]} and ${sources[1]}`
  return `${sources.slice(0, -1).join(', ')} and ${sources[sources.length - 1]}`
}

function compatibilitySummary(checks: { passed: boolean }[]) {
  const failed = checks.filter((check) => !check.passed).length
  if (failed === 0)
    return `All ${checks.length} compatibility checks passed. Whether the draft is any use is what evaluation tests.`
  return `${failed} compatibility ${failed === 1 ? 'check needs' : 'checks need'} attention before this draft can run.`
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

function Compose({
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
      id="compose"
      aria-labelledby="compose-title"
    >
      <h2 id="compose-title">Compose</h2>
      <form className="space-y-5" onSubmit={submit}>
        <div className="max-w-sm">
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
          legend="Supplementary evidence"
          name="source"
          options={view.supplementarySources}
          value={source}
          onChange={setSource}
        />
        <p className="text-sm text-muted">
          Every agent also consults {joinSources(view.commonSources)}.
        </p>
        <Choice
          legend="Work it prepares"
          name="handoff"
          options={view.handoffs}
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
      <div className="space-y-3 border-t border-line pt-4">
        <h3>Instructions the agent will follow</h3>
        <p className="max-w-prose text-sm text-muted">
          Written and maintained by the company. They guide the AI. They do not
          grant it any authority, and the platform checks its response
          separately.
        </p>
        <Curated label="Agent instructions" text={view.instructions} />
        <Curated label="Task prompt" text={view.prompt} />
        {workflow && <Curated label="Workflow" text={workflow} />}
      </div>
      {draft && (
        <div className="space-y-2 border-t border-line pt-4">
          <h3>Can the saved draft run?</h3>
          {draft.compatibility.every((check) => check.passed) ? (
            <details>
              <summary>{compatibilitySummary(draft.compatibility)}</summary>
              <div className="mt-2">
                <Checks checks={draft.compatibility} />
              </div>
            </details>
          ) : (
            <>
              <p className="max-w-prose text-sm text-muted">
                {compatibilitySummary(draft.compatibility)} Compatibility only.
                Whether it is any use is what evaluation tests.
              </p>
              <Checks checks={draft.compatibility} />
            </>
          )}
        </div>
      )}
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
