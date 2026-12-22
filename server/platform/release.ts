import { randomUUID } from 'node:crypto'
import type { Knex } from 'knex'
import type {
  CheckResult,
  DeploymentView,
  DraftView,
  Persona,
  VersionView,
  WorkbenchView,
} from '../../models/clearance.ts'
import {
  AgentDefinition,
  checkReadiness,
  fingerprintOf,
  loadDefinition,
} from './definitions.ts'
import { CurrentDraft, currentDraft } from './draft.ts'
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

/** Only the latest evaluation of this exact definition can qualify it. */
async function releaseState(
  db: Knex,
  draft: CurrentDraft,
): Promise<DraftView['release'] & { evaluationId: string | null }> {
  const { fingerprint, definition } = draft
  const published = await db('versions').where({ fingerprint }).first()
  const evaluation = await db('evaluations')
    .where({ fingerprint })
    .orderByRaw('rowid desc')
    .first()
  const required = Number((await db('examples').count({ n: '*' }).first())?.n)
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
  if (evaluation.passed !== evaluation.total || evaluation.total !== required)
    return no(
      `The latest evaluation passed ${evaluation.passed} of ${required} required examples. All must pass.`,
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
  if (draft) {
    const { eligible, reason, publishedVersion } = await releaseState(db, draft)
    view = {
      ...draft.choices,
      fingerprint: draft.fingerprint,
      compatibility: await checkReadiness(db, draft.definition, 'development'),
      release: { eligible, reason, publishedVersion },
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

export async function publishDraft(
  db: Knex,
  persona: Persona,
): Promise<VersionView> {
  const id = randomUUID()
  await db.transaction(async (trx) => {
    const draft = await currentDraft(trx)
    if (!draft) throw new Refusal(409, 'no_draft', 'There is no saved draft.')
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
      environment: persona.environment,
      personaId: persona.id,
      kind: 'published',
      summary: `${draft.choices.name} published as v${number}`,
    })
  })
  const version = (await publishedVersions(db)).find((item) => item.id === id)
  if (!version) throw new Error('Published version could not be read back')
  return version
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

export async function deployVersion(
  db: Knex,
  persona: Persona,
  input: { versionId?: unknown; rehearsal?: unknown },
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
  const evaluation = await db('evaluations')
    .where({ id: version.evaluation_id, fingerprint: version.fingerprint })
    .first()
  const intact = await isIntact(db, version)
  const qualified =
    evaluation !== undefined && evaluation.passed === evaluation.total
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
      passed: qualified,
      detail: qualified
        ? `All ${evaluation.total} examples passed for this exact definition.`
        : 'There is no passing evaluation for this exact definition.',
    },
    {
      stage: 'authority',
      label: 'Release authority',
      passed: persona.role === 'developer',
      detail: `${persona.name} is acting as ${persona.title.toLowerCase()}, who may deploy checked versions.`,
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
      environment: persona.environment,
      personaId: persona.id,
      kind: `deployment_${outcome}`,
      summary: `${definition.name} v${version.number}: ${outcome}`,
    })
  }

  if (checks.some((check) => !check.passed)) {
    await db.transaction((trx) => record(trx, 'blocked', checks, null))
  } else {
    try {
      await db.transaction(async (trx) => {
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
          fingerprint: version.fingerprint,
          definition: version.definition,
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
      await db.transaction((trx) =>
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
