import type { Knex } from 'knex'
import type { Environment, EvidenceItem } from '../../models/clearance.ts'
import { hashOf, isAllowed } from './definitions.ts'
import { Refusal } from './refusal.ts'

export interface CaseRecord {
  id: string
  environment: Environment
  customer: string
  title: string
  artist: string
  enquiry: string
  status: string
  received_at: string
}

interface Subject {
  title: string
  artist: string
}

export const sameText = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase()

export async function findCase(
  db: Knex,
  environment: Environment,
  id: string,
): Promise<CaseRecord> {
  const row = await db('cases').where({ id, environment }).first()
  if (!row) throw new Refusal(404, 'no_case', 'There is no case with that id.')
  return row
}

/** Reads the named sources, only where this environment permits them. */
export async function retrieveEvidence(
  db: Knex,
  environment: Environment,
  sources: string[],
  subject: Subject,
  caseId: string,
): Promise<EvidenceItem[]> {
  const about = (table: string) =>
    db(table)
      .where({ environment })
      .whereRaw('lower(title) = ? and lower(artist) = ?', [
        subject.title.trim().toLowerCase(),
        subject.artist.trim().toLowerCase(),
      ])
      .orderBy('ref')

  const items: EvidenceItem[] = []
  for (const source of sources) {
    if (!(await isAllowed(db, environment, source)))
      throw new Refusal(
        403,
        'source_not_permitted',
        `This environment does not permit ${source}.`,
      )
    if (source === 'rights-register') {
      for (const row of await about('rights_records'))
        items.push({
          ref: row.ref,
          kind: 'rights-record',
          title: `${row.right === 'recording' ? 'Recording' : 'Composition'} entry for ${row.title}`,
          detail: row.detail,
          right: row.right,
          holder: row.holder,
          verified: Boolean(row.verified),
        })
    } else if (source === 'clearance-procedure') {
      for (const row of await db('guidance').orderBy('ref'))
        items.push({
          ref: row.ref,
          kind: 'guidance',
          title: row.title,
          detail: row.detail,
        })
    } else if (source === 'previous-cases') {
      for (const row of await about('previous_cases'))
        items.push({
          ref: row.ref,
          kind: 'previous-case',
          title: `Earlier enquiry about ${row.title}`,
          detail: row.detail,
          party: row.party,
        })
    } else if (source === 'customer-notes') {
      for (const row of await db('customer_notes')
        .where({ environment, case_id: caseId })
        .orderBy('ref'))
        items.push({
          ref: row.ref,
          kind: 'customer-note',
          title: 'What this customer told us',
          detail: row.detail,
          proposedUse: row.proposed_use,
        })
    } else {
      throw new Refusal(409, 'unknown_source', `${source} is not a source.`)
    }
  }
  return items
}

/**
 * Identifies the facts a proposal rests on. Directory results are excluded:
 * they are a point-in-time lead, recorded with the run.
 */
export function evidenceHash(kase: CaseRecord, items: EvidenceItem[]): string {
  return hashOf({ kase, items })
}
