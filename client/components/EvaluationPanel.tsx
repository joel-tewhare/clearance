import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import type { ExampleResult, WorkbenchView } from '../../models/clearance.ts'
import * as api from '../apis/clearance.ts'
import { stillUnknown, type Attempt } from './Workbench.tsx'
import { comparisonText, evaluationOutcome } from '../presentation.ts'
import {
  ChangeProblem,
  Checks,
  EngineeringNotes,
  Evidence,
  formatTime,
  handoffLabel,
  HandoffPreview,
  Problem,
  Simulated,
  sourceLabel,
} from './ui.tsx'

export default function EvaluationPanel({
  view,
  attempt,
  unsaved,
  onEvaluated,
}: {
  view: WorkbenchView
  attempt: Attempt
  unsaved: boolean
  onEvaluated: () => Promise<unknown>
}) {
  const [chosenId, setChosenId] = useState<string | null>(null)
  const [mine, setMine] = useState(0)
  // Evaluations already on record when this attempt began. A newer one means
  // the evaluation ran, whatever its reply said.
  const [known, setKnown] = useState<string[]>([])
  const evaluate = useMutation({
    mutationFn: api.evaluateDraft,
    onMutate: () => {
      setKnown(view.evaluations.map((item) => item.id))
      setMine(attempt.begin())
    },
    onSettled: async (evaluation) => {
      await onEvaluated()
      if (evaluation) setChosenId(evaluation.id)
    },
  })
  const happened = view.evaluations.some((item) => !known.includes(item.id))
  const shown =
    view.evaluations.find((item) => item.id === chosenId) ?? view.evaluations[0]
  const detail = useQuery({
    queryKey: ['evaluation', shown?.id],
    queryFn: () => api.getEvaluation(shown?.id ?? ''),
    enabled: Boolean(shown),
  })

  return (
    <section
      className="record space-y-4"
      id="evaluate"
      aria-labelledby="evaluate-title"
    >
      <h2 id="evaluate-title">Evaluate</h2>
      <p className="max-w-prose">
        Evaluate the saved draft against {view.examples.length} Development
        examples. Every example must pass before this draft can be published.
        Compatibility only asks whether the draft can run.
      </p>
      <button
        type="button"
        className="btn btn-primary"
        disabled={!view.draft || evaluate.isPending}
        onClick={() => evaluate.mutate()}
      >
        {evaluate.isPending ? 'Evaluating…' : 'Evaluate saved draft'}
      </button>
      {evaluate.error && stillUnknown(evaluate, attempt, mine, happened) && (
        <ChangeProblem
          error={evaluate.error}
          refused="The evaluation did not run"
        />
      )}

      {!shown && (
        <details>
          <summary>What the examples expect</summary>
          <ul className="mt-2 space-y-2">
            {view.examples.map((example) => (
              <li key={example.id}>
                <span className="font-medium">{example.title}.</span>{' '}
                {example.expectation}
              </li>
            ))}
          </ul>
        </details>
      )}

      {shown && (
        <>
          <div>
            <label htmlFor="evaluation" className="font-medium">
              Results shown
            </label>
            <select
              id="evaluation"
              className="field mt-1"
              value={shown.id}
              onChange={(event) => setChosenId(event.target.value)}
            >
              {view.evaluations.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.passed} of {item.total} passed: {item.name},{' '}
                  {sourceLabel[item.supplementarySource].toLowerCase()},{' '}
                  {handoffLabel[item.handoff].toLowerCase()},{' '}
                  {formatTime(item.createdAt)}
                  {item.current ? '' : ' (earlier definition)'}
                </option>
              ))}
            </select>
          </div>
          <p role="status" className="font-medium">
            {shown.passed} of {shown.total} examples passed.{' '}
            {!shown.current
              ? 'These results describe an earlier definition. They stay on record but cannot qualify the current draft.'
              : shown.requirementsCurrent
                ? 'These results describe the saved draft.'
                : 'These results describe the saved draft, but not the examples as they are now. They stay on record but cannot qualify it until it is evaluated again.'}
            {unsaved
              ? ' The edits currently on the form are not saved, so they are not what these results describe.'
              : ''}
          </p>
          {detail.error && (
            <Problem
              title="Results could not be loaded"
              detail={detail.error.message}
            />
          )}
          <ul className="divide-y divide-line border-y border-line">
            {detail.data?.results.map((result) => (
              <Result key={shown.id + result.exampleId} result={result} />
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

function Result({ result }: { result: ExampleResult }) {
  const { trace } = result
  const scope = `trace-${trace.id}`
  return (
    <li className="py-3">
      <details open={!result.passed}>
        <summary>
          <span
            className={`font-semibold ${result.passed ? 'text-confirmed' : 'text-conflict'}`}
          >
            {result.passed ? 'Passed' : 'Failed'}
          </span>{' '}
          <span className="font-medium">{result.title}</span>
        </summary>
        <div className="mt-3 space-y-4">
          <p className="max-w-prose">{result.expectation}</p>
          <table className="comparison">
            <thead>
              <tr>
                <th>Compared</th>
                <th>Expected</th>
                <th>Observed</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {result.comparisons.map((item) => (
                <tr key={item.label}>
                  <td data-label="Compared">{item.label}</td>
                  <td data-label="Expected">{comparisonText(item.expected)}</td>
                  <td data-label="Observed">{comparisonText(item.observed)}</td>
                  <td
                    data-label="Result"
                    className={`font-medium ${item.passed ? 'text-confirmed' : 'text-conflict'}`}
                  >
                    {item.passed ? 'Met' : 'Not met'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            <span className="font-medium">What happened:</span>{' '}
            {evaluationOutcome(result)}
          </p>
          <details>
            <summary>Evidence retrieved ({trace.evidence.length})</summary>
            <Evidence items={trace.evidence} scope={scope} />
          </details>
          {trace.proposal && (
            <details>
              <summary>Work it would prepare</summary>
              <div className="mt-2">
                <HandoffPreview
                  content={trace.proposal.content}
                  kind={trace.proposal.kind}
                  scope={scope}
                />
              </div>
            </details>
          )}
          {trace.checks.length > 0 && (
            <details>
              <summary>Platform checks on the response</summary>
              <div className="mt-2">
                <Checks checks={trace.checks} />
              </div>
            </details>
          )}
          <EngineeringNotes label="Engineering notes for this example">
            <p>
              Evaluation runs the same runtime used on employee cases, against
              Development examples only. A structurally valid response can still
              fail if the observed result does not match what the example
              expects.
            </p>
            <p>
              Inspired by pre-release testing of a solution before it is
              deployed to another environment. Passing these examples does not
              measure a live model.
            </p>
            {trace.request && (
              <details>
                <summary>Assembled task sent for inference</summary>
                <pre className="code mt-2">
                  {JSON.stringify(trace.request, null, 2)}
                </pre>
              </details>
            )}
            {trace.response !== null && (
              <details>
                <summary>
                  Response received <Simulated>AI</Simulated>
                </summary>
                <pre className="code mt-2">{trace.response}</pre>
              </details>
            )}
            {trace.checks.length > 0 && (
              <ul className="list-disc pl-5">
                {trace.checks.map((check) => (
                  <li key={check.stage + check.label}>
                    {check.stage}: {check.detail}
                  </li>
                ))}
              </ul>
            )}
          </EngineeringNotes>
        </div>
      </details>
    </li>
  )
}
