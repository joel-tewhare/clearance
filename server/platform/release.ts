import { randomUUID } from 'node:crypto'
import type { Knex } from 'knex'
import type {
  CheckResult,
  DeploymentView,
  DraftView,
  VersionView,
  WorkbenchView,
} from '../../models/clearance.ts'
import {
  AgentDefinition,
  checkReadiness,
  fingerprintOf,
  loadDefinition,
} from './definitions.ts'
import { Actor, inDemonstration, RESET } from './demonstration.ts'
import { contractOf, evaluationContract } from './evaluation.ts'
import { CurrentDraft, currentDraft, usableDraft } from './draft.ts'
import { recordEvent } from './events.ts'
import { Refusal } from './refusal.ts'
import {
  companyResources,
  deploymentRecord,
  evaluationSummaries,
  installationsIn,
  publishedVersions,
} from './views.ts'

const target = 'production'

interface DeploymentInput {
  versionId?: unknown
  rehearsal?: unknown
}

/** Only the latest evaluation of this exact definition can qualify it. */
async function releaseState(
  db: Knex,
  draft: CurrentDraft,
): Promise<DraftView['release'] & { evaluationId: string | null }> {
  const { fingerprint, definition } = draft
  if (!definition || !fingerprint)
    return {
      eligible: false,
      reason: draft.unresolved ?? 'This draft cannot be resolved.',
      publishedVersion: null,
      evaluationId: null,
    }
  const published = await db('versions').where({ fingerprint }).first()
  const evaluation = await db('evaluations')
    .where({ fingerprint })
    .orderByRaw('rowid desc')
    .first()
  const examples: string[] = await db('examples').pluck('id')
  const met: string[] = await db('evaluation_results')
    .where({ evaluation_id: evaluation?.id ?? '', passed: true })
    .pluck('example_id')
  const required = examples.length
  const passed = examples.filter((id) => met.includes(id)).length
  const readiness = await checkReadiness(db, definition, 'development')
  const no = (reason: string) => ({
    eligible: false,
    reason,
    publishedVersion: published?.number ?? null,
    evaluationId: null,
  })

  if (published)
    return no(
      `This exact definition is already published as v${published.number}.`,
    )
  if (!evaluation)
    return no(
      'This exact draft has not been evaluated. Results for an earlier definition do not count.',
    )
  if (evaluation.requirements !== (await evaluationContract(db, definition)))
    return no(
      'The examples or the evidence behind them have changed since this draft was evaluated. Evaluate it again.',
    )
  if (passed !== required)
    return no(
      `The latest evaluation passed ${passed} of ${required} required examples. All must pass.`,
    )
  const blocked = readiness.find((check) => !check.passed)
  if (blocked) return no(blocked.detail)
  return {
    eligible: true,
    reason: `All ${required} examples passed for this exact draft. It can be published.`,
    publishedVersion: null,
    evaluationId: evaluation.id,
  }
}

export async function workbenchView(db: Knex): Promise<WorkbenchView> {
  const draft = await currentDraft(db)
  let view: DraftView | null = null
  if (draft?.definition && draft.fingerprint) {
    const { eligible, reason, publishedVersion } = await releaseState(db, draft)
    view = {
      ...draft.choices,
      fingerprint: draft.fingerprint,
      compatibility: await checkReadiness(db, draft.definition, 'development'),
      release: { eligible, reason, publishedVersion },
    }
  } else if (draft) {
    const reason = draft.unresolved ?? 'This draft cannot be resolved.'
    view = {
      ...draft.choices,
      fingerprint: '',
      compatibility: [
        {
          stage: 'resources',
          label: 'Company resources',
          passed: false,
          detail: reason,
        },
      ],
      release: { eligible: false, reason, publishedVersion: null },
    }
  }
  return {
    ...(await companyResources(db)),
    draft: view,
    evaluations: await evaluationSummaries(db, draft?.fingerprint ?? null),
    versions: await publishedVersions(db),
    installations: await installationsIn(db, target),
    deployments: await deploymentRecord(db),
  }
}

/**
 * Keeps a record that a release was refused. It is written separately because
 * the refusal has already undone the attempt.
 */
async function recordingRefusal<T>(
  db: Knex,
  actor: Actor,
  attempt: 'publish' | 'deploy',
  work: () => Promise<T>,
): Promise<T> {
  try {
    return await work()
  } catch (error) {
    if (error instanceof Refusal && error.code !== RESET)
      await inDemonstration(db, actor, (trx) =>
        recordEvent(trx, {
          environment: actor.environment,
          personaId: actor.id,
          kind: 'release_refused',
          summary: `${actor.name} could not ${attempt}: ${error.message}`,
        }),
      )
    throw error
  }
}

export const publishDraft = (db: Knex, actor: Actor) =>
  recordingRefusal(db, actor, 'publish', () => publish(db, actor))

export const deployVersion = (db: Knex, actor: Actor, input: DeploymentInput) =>
  recordingRefusal(db, actor, 'deploy', () => deploy(db, actor, input))

async function publish(db: Knex, actor: Actor): Promise<VersionView> {
  const id = randomUUID()
  await inDemonstration(db, actor, async (trx) => {
    const draft = await usableDraft(trx)
    const state = await releaseState(trx, draft)
    if (!state.eligible) throw new Refusal(409, 'not_eligible', state.reason)
    const last = await trx('versions').max({ number: 'number' }).first()
    const number = Number(last?.number ?? 0) + 1
    await trx('versions').insert({
      id,
      number,
      fingerprint: draft.fingerprint,
      definition: JSON.stringify(draft.definition),
      evaluation_id: state.evaluationId,
      published_at: new Date().toISOString(),
    })
    await recordEvent(trx, {
      environment: actor.environment,
      personaId: actor.id,
      kind: 'published',
      summary: `${draft.choices.name} published as v${number}`,
    })
  })
  const version = (await publishedVersions(db)).find((item) => item.id === id)
  if (!version) throw new Error('Published version could not be read back')
  return version
}

/**
 * The latest evaluation of this exact definition qualifies it only when every
 * current required example has a passing result and the contract recorded is
 * the contract in force now.
 */
async function qualificationOf(
  db: Knex,
  version: { fingerprint: string; definition: string },
) {
  const latest = await db('evaluations')
    .where({ fingerprint: version.fingerprint })
    .orderByRaw('rowid desc')
    .first()
  const examples: string[] = await db('examples').pluck('id')
  const met: string[] = latest
    ? await db('evaluation_results')
        .where({ evaluation_id: latest.id, passed: true })
        .pluck('example_id')
    : []
  const qualified =
    latest !== undefined && examples.every((id) => met.includes(id))
  const contract = await contractOf(db, version.definition)
  return {
    latest,
    qualified,
    applicable:
      qualified && contract !== null && latest.requirements === contract,
  }
}

/** True only if the stored definition still is what was evaluated. */
async function isIntact(
  db: Knex,
  row: { definition: string; fingerprint: string },
) {
  try {
    const loaded = await loadDefinition(db, JSON.parse(row.definition))
    return fingerprintOf(loaded) === row.fingerprint
  } catch (error) {
    if (error instanceof Refusal) return false
    throw error
  }
}

async function deploy(
  db: Knex,
  actor: Actor,
  input: DeploymentInput,
): Promise<DeploymentView> {
  if (
    typeof input.versionId !== 'string' ||
    typeof input.rehearsal !== 'boolean'
  )
    throw new Refusal(400, 'invalid_deployment', 'Choose a published version.')
  const rehearsal = input.rehearsal
  const version = await db('versions').where({ id: input.versionId }).first()
  if (!version)
    throw new Refusal(
      404,
      'no_version',
      'Only a published version can be deployed.',
    )

  const definition: AgentDefinition = JSON.parse(version.definition)
  const intact = await isIntact(db, version)
  const qualification = await qualificationOf(db, version)
  const applicable = qualification.applicable
  const latest = qualification.latest
  const checks: CheckResult[] = [
    {
      stage: 'version',
      label: 'Published version',
      passed: intact,
      detail: intact
        ? `v${version.number} is unchanged since it was published.`
        : `v${version.number} no longer matches what was published.`,
    },
    {
      stage: 'evaluation',
      label: 'Evaluation',
      passed: applicable,
      detail: applicable
        ? `All ${latest?.total} examples passed for this exact definition.`
        : qualification.qualified
          ? 'The examples or the evidence behind them have changed since this version was evaluated. Evaluate the definition again.'
          : 'There is no passing evaluation for this exact definition.',
    },
    {
      stage: 'authority',
      label: 'Release authority',
      passed: actor.role === 'developer',
      detail: `${actor.name} is acting as ${actor.title.toLowerCase()}, who may deploy checked versions.`,
    },
    // A rehearsal can only withhold the connection. It cannot supply one.
    ...(await checkReadiness(db, definition, target, {
      withoutConnection: rehearsal,
    })),
  ]

  const id = randomUUID()
  const record = async (
    trx: Knex,
    outcome: DeploymentView['outcome'],
    results: CheckResult[],
    installationId: string | null,
  ) => {
    await trx('deployments').insert({
      id,
      version_id: version.id,
      installation_id: installationId,
      outcome,
      rehearsal,
      checks: JSON.stringify(results),
      created_at: new Date().toISOString(),
    })
    await recordEvent(trx, {
      environment: actor.environment,
      personaId: actor.id,
      kind: `deployment_${outcome}`,
      summary: `${definition.name} v${version.number}: ${outcome}`,
    })
  }

  if (checks.some((check) => !check.passed)) {
    await inDemonstration(db, actor, (trx) =>
      record(trx, 'blocked', checks, null),
    )
  } else {
    try {
      await inDemonstration(db, actor, async (trx) => {
        // Checked again as it installs, not only when the request arrived.
        const stored = await trx('versions').where({ id: version.id }).first()
        const again = stored && (await qualificationOf(trx, stored))
        const since = [
          ...(!stored ||
          stored.definition !== version.definition ||
          stored.fingerprint !== version.fingerprint ||
          (await isIntact(trx, stored)) !== intact
            ? ['version']
            : []),
          ...(!again?.applicable ? ['evaluation'] : []),
          ...(await checkReadiness(trx, definition, target)).flatMap(
            (check, at) =>
              check.passed ===
              checks.find((earlier) => earlier.stage === check.stage)?.passed
                ? []
                : [checks[3 + at]?.stage ?? check.stage],
          ),
        ]
        if (since.length > 0)
          throw new Refusal(
            409,
            'changed_during_deployment',
            'Something this deployment depends on changed while it was being checked, so nothing was installed. Deploy again.',
          )
        const slot = { environment: target, slot: 'visitor', active: true }
        const current = await trx('installations').where(slot).first()
        if (current?.version_id === version.id)
          throw new Refusal(
            409,
            'already_installed',
            `v${version.number} is already installed.`,
          )
        const installationId = randomUUID()
        await trx('installations').where(slot).update({ active: false })
        await trx('installations').insert({
          ...slot,
          id: installationId,
          version_id: version.id,
          version_label: `v${version.number}`,
          fingerprint: stored.fingerprint,
          definition: stored.definition,
          installed_at: new Date().toISOString(),
        })
        const active = await trx('installations').where(slot)
        if (
          active.length !== 1 ||
          active[0].version_id !== version.id ||
          !(await isIntact(trx, active[0]))
        )
          throw new Error('Installed definition did not match the version')
        await record(
          trx,
          'installed',
          [
            ...checks,
            {
              stage: 'installation',
              label: 'Read back',
              passed: true,
              detail: `Production’s active definition matches v${version.number}.`,
            },
          ],
          installationId,
        )
      })
    } catch (error) {
      if (error instanceof Refusal) throw error
      // eslint-disable-next-line no-console
      console.error('Installation rolled back:', (error as Error).message)
      await inDemonstration(db, actor, (trx) =>
        record(
          trx,
          'blocked',
          [
            ...checks,
            {
              stage: 'installation',
              label: 'Installation',
              passed: false,
              detail:
                'Installing failed and was undone. The previous installation is still active.',
            },
          ],
          null,
        ),
      )
    }
  }
  const saved = (await deploymentRecord(db)).find((item) => item.id === id)
  if (!saved) throw new Error('Deployment could not be read back')
  return saved
}
