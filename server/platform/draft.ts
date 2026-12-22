import type { Knex } from 'knex'
import type { DraftChoices } from '../../models/clearance.ts'
import {
  AgentDefinition,
  fingerprintOf,
  loadDefinition,
  parseChoices,
  resolveDefinition,
} from './definitions.ts'

export interface CurrentDraft {
  choices: DraftChoices
  definition: AgentDefinition
  fingerprint: string
}

/**
 * The draft stores choices only. Revisions are resolved each time, so a new
 * prompt or workflow revision changes the fingerprint and needs re-evaluation.
 */
export async function currentDraft(db: Knex): Promise<CurrentDraft | null> {
  const row = await db('drafts').where({ id: 'visitor' }).first()
  if (!row) return null
  const choices: DraftChoices = {
    name: row.name,
    supplementarySource: row.supplementary_source,
    handoff: row.handoff,
  }
  const definition = await resolveDefinition(db, choices)
  return {
    choices,
    definition,
    fingerprint: fingerprintOf(await loadDefinition(db, definition)),
  }
}

export async function saveDraft(db: Knex, input: unknown) {
  const choices = parseChoices(input)
  await db('drafts')
    .insert({
      id: 'visitor',
      name: choices.name,
      supplementary_source: choices.supplementarySource,
      handoff: choices.handoff,
      updated_at: new Date().toISOString(),
    })
    .onConflict('id')
    .merge()
}
