import { useMutation } from '@tanstack/react-query'
import type { WorkbenchView } from '../../models/clearance.ts'
import * as api from '../apis/clearance.ts'
import {
  Checks,
  formatTime,
  handoffLabel,
  Problem,
  sourceLabel,
} from './ui.tsx'

export default function ReleasePanel({
  view,
  onChanged,
}: {
  view: WorkbenchView
  onChanged: () => Promise<unknown>
}) {
  const publish = useMutation({
    mutationFn: api.publishDraft,
    onSettled: onChanged,
  })
  const deploy = useMutation({ mutationFn: api.deploy, onSettled: onChanged })
  const busy = publish.isPending || deploy.isPending

  return (
    <section className="panel space-y-5" aria-labelledby="release">
      <h2 id="release">Release</h2>

      <div className="space-y-2">
        <h3>1. Publish a fixed version in Development</h3>
        <p role="status" className="max-w-prose">
          {view.draft?.release.reason ?? 'Save and evaluate a draft first.'}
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
        {publish.error && (
          <Problem
            title="Nothing was published"
            detail={publish.error.message}
          />
        )}
      </div>

      <div className="space-y-2 border-t border-line pt-4">
        <h3>2. Deploy a published version to Production</h3>
        <p className="max-w-prose text-sm text-muted">
          Employees see no change until this succeeds. Deployment installs the
          definition only. Records, permissions and connections stay where they
          are.
        </p>
        {view.versions.length === 0 && <p>No versions published yet.</p>}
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
                  Rehearse a missing connection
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
        {deploy.error && (
          <Problem
            title="Nothing was installed"
            detail={deploy.error.message}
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
            Version {deploy.data.versionNumber} is installed. Production was
            read back and matches it.
          </p>
        )}
      </div>

      <div className="space-y-2 border-t border-line pt-4">
        <h3>Installed in Production now</h3>
        <ul className="space-y-2">
          {view.installations.map((item) => (
            <li key={item.id}>
              <span className="font-medium">{item.name}</span>{' '}
              {item.versionLabel}
              <span className="block text-sm text-muted">
                {sourceLabel[item.supplementarySource]},{' '}
                {handoffLabel[item.handoff].toLowerCase()}, installed{' '}
                {formatTime(item.installedAt)}, definition{' '}
                <code>{item.fingerprint.slice(0, 12)}</code>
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
    </section>
  )
}
