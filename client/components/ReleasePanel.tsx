import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import type { WorkbenchView } from '../../models/clearance.ts'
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

  return (
    <section
      className="record space-y-5"
      id="release"
      aria-labelledby="release-title"
    >
      <h2 id="release-title">Release</h2>

      <div className="space-y-2">
        <h3>1. Publish a fixed version in Development</h3>
        <p role="status" className="max-w-prose">
          {view.draft?.release.reason ??
            (view.draft || !current ? '' : 'Save and evaluate a draft first.')}
        </p>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!view.draft?.release.eligible || busy}
          onClick={() => {
            deploy.reset()
            publish.mutate()
          }}
        >
          Publish saved draft
        </button>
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
      </div>

      <div className="space-y-2 border-t border-line pt-4">
        <h3>2. Deploy a published version to Production</h3>
        <p className="max-w-prose text-sm text-muted">
          Employees see no change until this succeeds. Deployment installs the
          definition only. Records, permissions and connections stay where they
          are. Testing without a connection simulates a missing Production
          connection and does not change the real one.
        </p>
        {view.versions.length === 0 && current && (
          <p>No versions published yet.</p>
        )}
        <ul className="divide-y divide-line">
          {view.versions.map((version) => (
            <li
              key={version.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3"
            >
              <span>
                <span className="font-medium">
                  {version.name} v{version.number}
                </span>
                <span className="block text-sm text-muted">
                  {sourceLabel[version.supplementarySource]},{' '}
                  {handoffLabel[version.handoff].toLowerCase()}, published{' '}
                  {formatTime(version.publishedAt)}
                </span>
              </span>
              <span className="flex flex-wrap gap-3 sm:ml-auto">
                <button
                  type="button"
                  className="btn"
                  disabled={busy}
                  onClick={() => {
                    publish.reset()
                    deploy.mutate({ versionId: version.id, rehearsal: true })
                  }}
                >
                  Test deployment without a connection
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busy || version.installed}
                  onClick={() => {
                    publish.reset()
                    deploy.mutate({ versionId: version.id, rehearsal: false })
                  }}
                >
                  {version.installed ? 'Installed' : 'Deploy to Production'}
                </button>
              </span>
            </li>
          ))}
        </ul>
        {deploy.error &&
          stillUnknown(
            deploy,
            attempt,
            deploying,
            view.deployments.length > deploymentsBefore,
          ) && (
            <ChangeProblem
              error={deploy.error}
              refused="Nothing was installed"
            />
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
      </div>

      <div className="space-y-2 border-t border-line pt-4">
        <h3>Installed in Production now</h3>
        <ul className="space-y-2">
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
      </div>

      {view.deployments.length > 0 && (
        <div className="space-y-2 border-t border-line pt-4">
          <h3>Deployment record</h3>
          <ul className="space-y-2">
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
        </div>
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
