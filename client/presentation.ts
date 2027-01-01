import type { CheckResult, ExampleResult } from '../models/clearance.ts'

const identifiers: [string, string][] = [
  ['prepare-specialist-brief', 'a specialist brief'],
  ['create-research-task', 'a research task'],
  ['rights-holder-lookup', 'the rights-holder lookup'],
  ['clearance-procedure', 'the clearance procedure'],
  ['rights-register', 'the rights register'],
  ['previous-cases', 'previous cases'],
  ['customer-notes', 'customer notes'],
  ['sandbox-directory', 'the Development directory connection'],
  ['company-directory', 'the Production directory connection'],
]

const comparisonLabels: Record<string, string> = {
  proposed: 'Proposal prepared',
  'no gap': 'No new work',
  clarify: 'More detail needed',
  refused: 'Refused',
  rejected: 'Rejected',
  blocked: 'Could not run',
  match: 'Match found',
  'no match': 'No match',
  unavailable: 'Directory unavailable',
  'not needed': 'Not needed',
}

/** Operational wording for a stored version label. The stored label is unchanged. */
export function operationalVersion(label: string) {
  return label === 'company baseline' ? 'company default' : label
}

export function operationalHistory(summary: string) {
  return operationalText(
    summary.split('company baseline').join('company default'),
  )
}

/** Restate implementation identifiers in role language. Unknown text is kept. */
export function operationalText(text: string) {
  let next = text
  for (const [id, label] of identifiers) next = next.split(id).join(label)
  return next
    .split(', the Development directory connection')
    .join('')
    .split(', the Production directory connection')
    .join('')
}

export function operationalChecks(checks: CheckResult[]) {
  return checks.map((check) => ({
    ...check,
    detail: operationalText(check.detail),
  }))
}

export function comparisonText(value: string) {
  return comparisonLabels[value] ?? operationalText(value)
}

/** Developer-facing evaluation summary from this example's observed result. */
export function evaluationOutcome(result: ExampleResult) {
  if (result.passed)
    return 'The observed result matched what this example expects.'
  const unmet = result.comparisons.filter((item) => !item.passed)
  if (unmet.length === 0)
    return `This example did not pass. Observed outcome: ${comparisonText(result.trace.outcome)}.`
  return unmet
    .map(
      (item) =>
        `${item.label} was not met: expected ${comparisonText(item.expected)}, observed ${comparisonText(item.observed)}.`,
    )
    .join(' ')
}
