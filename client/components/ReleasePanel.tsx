import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import type { VersionView, WorkbenchView } from '../../models/clearance.ts'
import * as api from '../apis/clearance.ts'
import { operationalVersion } from '../presentation.ts'
import {
  ChangeProblem,
  Checks,
  EngineeringNotes,
  formatTime,
  handoffLabel,
  Problem,
  sourceLabel,
} from './ui.tsx'
import { stillUnknown, type Attempt } from './Workbench.tsx'

export default function ReleasePanel({
  view,
  current,
  attempt,
  onChanged,
}: {
  view: WorkbenchView
  /** False while the workbench could not be read again. */
  current: boolean
  attempt: Attempt
  onChanged: () => Promise<unknown>
}) {
  const [publishing, setPublishing] = useState(0)
  const [deploying, setDeploying] = useState(0)
  // What was on record when the attempt began. Anything newer means it
  // happened, whatever its reply said.
  const [versionsBefore, setVersionsBefore] = useState(0)
  const [deploymentsBefore, setDeploymentsBefore] = useState(0)
  const publish = useMutation({
    mutationFn: api.publishDraft,
    onMutate: () => {
      setVersionsBefore(view.versions.length)
      setPublishing(attempt.begin())
    },
    onSettled: onChanged,
  })
  const deploy = useMutation({
    mutationFn: api.deploy,
    onMutate: () => {
      setDeploymentsBefore(view.deployments.length)
      setDeploying(attempt.begin())
    },
    onSettled: onChanged,
  })
  const busy = publish.isPending || deploy.isPending
  const latestDeployment = view.deployments[0]
  const currentEvaluation = view.evaluations.find((item) => item.current)
  const evaluationComplete = Boolean(
    currentEvaluation &&
    currentEvaluation.passed === currentEvaluation.total &&
    currentEvaluation.requirementsCurrent,
  )
  const publishedVersion = view.draft?.release.publishedVersion ?? null
  const published = publishedVersion !== null
  const currentVersion =
    view.versions.find((version) => version.number === publishedVersion) ??
    view.versions[0]
  const installed = Boolean(currentVersion?.installed)
  const otherVersions = view.versions.filter(
    (version) => version.id !== currentVersion?.id,
  )

  return (
    <section
      className="record space-y-5"
      id="release"
      aria-labelledby="release-title"
    >
      <h2 id="release-title">Release your agent</h2>

      <ol className="steps">
        <li
          className={`step ${
            evaluationComplete || published
              ? 'step-done'
              : currentEvaluation
                ? 'step-blocked'
                : view.draft
                  ? 'step-current'
                  : ''
          }`}
        >
          <StepMark />
          <h3>
            {evaluationComplete || published
              ? 'Evaluation complete'
              : 'Evaluate'}
          </h3>
          <p role="status" className="mt-1 max-w-prose text-sm text-muted">
            {evaluationComplete || published
              ? 'All required examples passed.'
              : (view.draft?.release.reason ??
                (view.draft || !current
                  ? ''
                  : 'Save and evaluate a draft first.'))}
          </p>
        </li>

        <li
          className={`step ${
            published
              ? 'step-done'
              : view.draft?.release.eligible
                ? 'step-current'
                : ''
          }`}
        >
          <StepMark />
          <h3>{published ? 'Published in Development' : 'Publish'}</h3>
          {published && currentVersion ? (
            <p className="mt-1 text-sm text-muted">
              {currentVersion.name} v{currentVersion.number}
            </p>
          ) : (
            <>
              <p className="mt-1 max-w-prose text-sm text-muted">
                Create a fixed version in Development.
              </p>
              {view.draft?.release.eligible && (
                <p className="mt-2 max-w-prose">{view.draft.release.reason}</p>
              )}
              <button
                type="button"
                className="btn btn-primary mt-3"
                disabled={!view.draft?.release.eligible || busy}
                onClick={() => {
                  deploy.reset()
                  publish.mutate()
                }}
              >
                Publish agent
              </button>
            </>
          )}
          {published && (
            <p role="status" className="mt-2 max-w-prose text-sm">
              {view.draft?.release.reason}
            </p>
          )}
          {publish.error &&
            stillUnknown(
              publish,
              attempt,
              publishing,
              view.versions.length > versionsBefore,
            ) && (
              <ChangeProblem
                error={publish.error}
                refused="Nothing was published"
              />
            )}
        </li>

        <li
          className={`step ${
            installed ? 'step-done' : published ? 'step-current' : ''
          }`}
        >
          <StepMark />
          <h3>
            {installed ? 'Available in Production' : 'Deploy to Production'}
          </h3>
          {published && currentVersion ? (
            <DeployVersion
              version={currentVersion}
              busy={busy}
              prominent
              onDeploy={(rehearsal) => {
                publish.reset()
                deploy.mutate({ versionId: currentVersion.id, rehearsal })
              }}
            />
          ) : (
            <p className="mt-1 max-w-prose text-sm text-muted">
              Make a published version available to employees.
            </p>
          )}
          {view.versions.length === 0 && current && (
            <p className="mt-2">No versions published yet.</p>
          )}
        </li>
      </ol>

      {deploy.error &&
        stillUnknown(
          deploy,
          attempt,
          deploying,
          view.deployments.length > deploymentsBefore,
        ) && (
          <ChangeProblem error={deploy.error} refused="Nothing was installed" />
        )}
      {deploy.data?.outcome === 'blocked' && (
        <Problem
          title="Deployment blocked"
          detail="The agents already in Production are unchanged. The failed check is listed below."
        />
      )}
      {deploy.data?.outcome === 'installed' && (
        <p role="status" className="font-medium text-confirmed">
          {view.versions.find(
            (version) => version.number === deploy.data?.versionNumber,
          )?.name ?? 'Version'}{' '}
          v{deploy.data.versionNumber} is installed. Employees can now use it.
        </p>
      )}

      {otherVersions.length > 0 && (
        <div className="space-y-3 border-t border-[#d8cfbe] pt-4">
          <h3>Other published versions</h3>
          {otherVersions.map((version) => (
            <DeployVersion
              key={version.id}
              version={version}
              busy={busy}
              prominent={false}
              onDeploy={(rehearsal) => {
                publish.reset()
                deploy.mutate({ versionId: version.id, rehearsal })
              }}
            />
          ))}
        </div>
      )}

      <details className="border-t border-[#d8cfbe] pt-4">
        <summary className="font-medium">
          Agents available in Production
        </summary>
        <ul className="mt-2 space-y-2">
          {view.installations.map((item) => (
            <li key={item.id}>
              <span className="font-medium">{item.name}</span>{' '}
              {operationalVersion(item.versionLabel)}
              <span className="block text-sm text-muted">
                {sourceLabel[item.supplementarySource]},{' '}
                {handoffLabel[item.handoff].toLowerCase()}, installed{' '}
                {formatTime(item.installedAt)}
              </span>
            </li>
          ))}
        </ul>
      </details>

      {view.deployments.length > 0 && (
        <details
          className="border-t border-[#d8cfbe] pt-4"
          open={latestDeployment?.outcome === 'blocked'}
        >
          <summary className="font-medium">
            Published versions and deployment history
          </summary>
          <ul className="mt-2 space-y-2">
            {view.deployments.map((item, index) => (
              <li key={item.id}>
                <details open={index === 0 && item.outcome === 'blocked'}>
                  <summary>
                    v{item.versionNumber}{' '}
                    <span
                      className={`font-semibold ${item.outcome === 'installed' ? 'text-confirmed' : 'text-conflict'}`}
                    >
                      {item.outcome}
                    </span>
                    {item.rehearsal && ', simulated missing connection'},{' '}
                    {formatTime(item.createdAt)}
                  </summary>
                  <div className="mt-2">
                    <Checks checks={item.checks} />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </details>
      )}

      <EngineeringNotes label="Engineering notes for release">
        <p>
          Inspired by solution versioning and environment deployment, including
          a connection that must exist in the target environment. This is a
          local demonstration, not a Microsoft product.
        </p>
        <p>
          After installation, Production is read back and the deployment record
          shows whether the active definition matches the published version.
        </p>
        {view.versions.map((version) => (
          <p key={version.id}>
            {version.name} v{version.number} fingerprint:{' '}
            {version.fingerprint.slice(0, 12)}.
          </p>
        ))}
        {view.installations.map((item) => (
          <p key={item.id}>
            Installed {item.name}: stored version label {item.versionLabel},
            definition {item.fingerprint.slice(0, 12)}.
          </p>
        ))}
      </EngineeringNotes>
    </section>
  )
}

function StepMark() {
  return (
    <span className="step-mark" aria-hidden="true">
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
}

function DeployVersion({
  version,
  busy,
  prominent,
  onDeploy,
}: {
  version: VersionView
  busy: boolean
  prominent: boolean
  onDeploy: (rehearsal: boolean) => void
}) {
  return (
    <div className="mt-2 space-y-3">
      <p className="max-w-prose text-sm text-muted">
        {version.installed
          ? `${version.name} v${version.number}`
          : `Make ${version.name} v${version.number} available to employees.`}
      </p>
      {!prominent && (
        <p className="text-sm text-muted">
          {sourceLabel[version.supplementarySource]},{' '}
          {handoffLabel[version.handoff].toLowerCase()}, published{' '}
          {formatTime(version.publishedAt)}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        {!version.installed && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy}
            onClick={() => onDeploy(false)}
          >
            Deploy to Production
          </button>
        )}
        {version.installed && (
          <button type="button" className="btn" disabled>
            Installed
          </button>
        )}
        <button
          type="button"
          className="quiet-action"
          disabled={busy}
          onClick={() => onDeploy(true)}
        >
          Test deployment without a connection
        </button>
      </div>
      <p className="text-sm text-muted">
        This simulates a missing Production connection. The real connection is
        not changed.
      </p>
      {!version.installed && (
        <p className="max-w-prose text-sm text-muted">
          Employees see no change until this succeeds. Deployment installs the
          definition only. Records, permissions and connections stay where they
          are.
        </p>
      )}
    </div>
  )
}
