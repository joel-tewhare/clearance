import type { Knex } from 'knex'
import type { DraftChoices } from '../../models/clearance.ts'
import {
  AgentDefinition,
  fingerprintOf,
  loadDefinition,
  parseChoices,
  resolveDefinition,
} from './definitions.ts'
import { Actor, inDemonstration } from './demonstration.ts'
import { Refusal } from './refusal.ts'

export interface CurrentDraft {
  choices: DraftChoices
  /** Null, with the reason, when a resource the choices need is not offered. */
  definition: AgentDefinition | null
  fingerprint: string | null
  unresolved: string | null
}

/**
 * The draft stores choices only. Revisions are resolved each time, so a new
 * prompt or workflow revision changes the fingerprint and needs re-evaluation.
 * Reading the draft never fails because a resource is missing: history and the
 * means to choose differently must stay available.
 */
export async function currentDraft(db: Knex): Promise<CurrentDraft | null> {
  const row = await db('drafts').where({ id: 'visitor' }).first()
  if (!row) return null
  const choices: DraftChoices = {
    name: row.name,
    supplementarySource: row.supplementary_source,
    handoff: row.handoff,
  }
  try {
    const definition = await resolveDefinition(db, choices)
    return {
      choices,
      definition,
      fingerprint: fingerprintOf(await loadDefinition(db, definition)),
      unresolved: null,
    }
  } catch (error) {
    if (!(error instanceof Refusal)) throw error
    return {
      choices,
      definition: null,
      fingerprint: null,
      unresolved: error.message,
    }
  }
}

/** The draft when it can be evaluated or released, or a refusal saying why not. */
export async function usableDraft(db: Knex) {
  const draft = await currentDraft(db)
  if (!draft)
    throw new Refusal(409, 'no_draft', 'Save a draft before continuing.')
  if (!draft.definition || !draft.fingerprint)
    throw new Refusal(409, 'missing_resource', draft.unresolved ?? '')
  return {
    ...draft,
    definition: draft.definition,
    fingerprint: draft.fingerprint,
  }
}

export async function saveDraft(db: Knex, actor: Actor, input: unknown) {
  const choices = parseChoices(input)
  await inDemonstration(db, actor, async (trx) => {
    await trx('drafts')
      .insert({
        id: 'visitor',
        name: choices.name,
        supplementary_source: choices.supplementarySource,
        handoff: choices.handoff,
        updated_at: new Date().toISOString(),
      })
      .onConflict('id')
      .merge()
  })
}
