import { randomUUID } from 'node:crypto'
import type { Knex } from 'knex'
import type { Environment, FindingStatus } from '../../models/clearance.ts'
import {
  fingerprintOf,
  loadDefinition,
  resolveDefinition,
} from '../platform/definitions.ts'
import * as clearance from './migrations/20261223000000_clearance.js'
import * as demonstration from './migrations/20261231000000_demonstration.js'
import * as requirements from './migrations/20261231120000_requirements.js'

const now = () => new Date().toISOString()

// Imported rather than read from disk so the bundled server can migrate too.
const migrations: Record<string, Knex.Migration> = {
  '20261223000000_clearance.js': clearance,
  '20261231000000_demonstration.js': demonstration,
  '20261231120000_requirements.js': requirements,
}
const migrationSource: Knex.MigrationSource<string> = {
  getMigrations: async () => Object.keys(migrations),
  getMigrationName: (name) => name,
  getMigration: async (name) => migrations[name],
}

export async function prepareDatabase(db: Knex) {
  await db.migrate.latest({ migrationSource })
  const seeded = await db('personas').first()
  if (!seeded) await db.transaction(seedBaseline)
}

/** Ends this demonstration and begins another from the baseline, or does neither. */
export async function resetDemonstration(db: Knex) {
  await db.transaction(async (trx) => {
    await trx('demonstration').update({ id: randomUUID() })
    for (const table of clearance.tablesChildFirst) await trx(table).del()
    await seedBaseline(trx)
  })
}

/** What an example expects, stated without reference to any configuration. */
export interface Expected {
  outcomes: string[]
  code?: string
  stage?: string
  recording?: { status: FindingStatus; holder: string | null; source?: string }
  composition?: {
    status: FindingStatus
    holder: string | null
    source?: string
  }
  lookup?: string
  lead?: string
  /** What a licensing specialist needs in order to start from a brief. */
  briefProposedUse?: string
}

const instructions = `You assist staff at a music rights company who are handling requests to sample existing recordings.

Your job
- Establish what the supplied evidence says about two separate rights: the sound recording, and the composition (music and lyrics) underneath it.
- Prepare the one kind of internal work named in the task, for a person to review.

Evidence
- Use only the evidence supplied with the task. If it does not say something, you do not know it.
- Cite the reference of the record that supports each finding. The record must be about that right.
- A previous case or a directory result is a lead. It can suggest who to ask. It cannot confirm who holds a right today.
- Never borrow the intended use described in one case for another customer.

Uncertainty
- Report a right as confirmed only when a verified register entry names one holder.
- If entries disagree, report the conflict. Do not choose between them.
- If nothing verified names a holder, report the right as unresolved and list the open question.
- If a lookup failed, say it failed. A failed lookup is not a "no match".

Limits
- Identifying a rights holder is not permission to use their work.
- You cannot grant, imply or predict permission, contact anyone, or change a record.`

const prompt = `Assess a request to sample "{{title}}" by {{artist}}.

1. For the recording and for the composition, give the status, the holder if confirmed, and the supporting references.
2. List any leads, each with the reference it came from.
3. State the customer's proposed use only if a note on this customer's own case describes it.
4. List every question that remains open.
5. Propose the action "{{action}}" and nothing else.

What the work is for: {{purpose}}

Return a single JSON object that matches the expected output. Do not add prose around it.`

const allowedEverywhere = [
  'rights-register',
  'clearance-procedure',
  'previous-cases',
  'customer-notes',
  'rights-holder-lookup',
  'create-research-task',
  'prepare-specialist-brief',
]

async function seedBaseline(trx: Knex) {
  await trx('personas').insert([
    {
      id: 'priya-raman',
      name: 'Priya Raman',
      title: 'Solution developer',
      role: 'developer',
      environment: 'development',
    },
    {
      id: 'tomas-reid',
      name: 'Tomás Reid',
      title: 'Rights researcher',
      role: 'employee',
      environment: 'production',
    },
  ])

  const resource = (
    kind: string,
    id: string,
    title: string,
    body: string,
    content: object = {},
  ) => ({
    kind,
    id,
    title,
    body,
    content: JSON.stringify(content),
    revision: 1,
    current: true,
    available: true,
  })
  await trx('catalogue').insert([
    resource(
      'source',
      'rights-register',
      'the rights register',
      'Current recording and composition entries.',
    ),
    resource(
      'source',
      'clearance-procedure',
      'the clearance procedure',
      'Company guidance on handling sample enquiries.',
    ),
    resource(
      'source',
      'previous-cases',
      'Previous cases',
      'What the company learned handling this recording before. Good for leads on who to ask.',
    ),
    resource(
      'source',
      'customer-notes',
      'Customer notes',
      'What this customer told us about their plans for the sample.',
    ),
    resource(
      'instructions',
      'rights-agent-instructions',
      'Rights agent instructions',
      instructions,
    ),
    resource(
      'prompt',
      'assess-sample-enquiry',
      'Assess a sample enquiry',
      prompt,
    ),
    resource(
      'workflow',
      'create-research-task',
      'Research task',
      'Give a researcher one clear ownership question to answer, with what is already known and any leads.',
      { handoff: 'research-task' },
    ),
    resource(
      'workflow',
      'prepare-specialist-brief',
      'Specialist brief',
      'Give a licensing specialist the proposed use, the supporting records and the open questions in one place.',
      { handoff: 'specialist-brief' },
    ),
    resource(
      'operation',
      'rights-holder-lookup',
      'Rights-holder lookup',
      'Asks the external directory who may represent a composition. Read-only.',
    ),
  ])
  await trx('guidance').insert({
    ref: 'PROC-7',
    title: 'Sample clearance procedure, section 7',
    detail:
      'Treat the recording and the composition as separate rights. Confirm a holder only from a verified register entry. Written permission from both holders is needed before a sample is used, and only the holders can give it.',
  })

  for (const environment of ['development', 'production'] as Environment[]) {
    await trx('environment_policies').insert(
      allowedEverywhere.map((resource_id) => ({
        environment,
        resource_id,
        allowed: true,
      })),
    )
  }
  await trx('connections').insert([
    {
      id: 'sandbox-directory',
      environment: 'development',
      operation: 'rights-holder-lookup',
      endpoint: 'simulated://directory/sandbox',
      available: true,
    },
    {
      id: 'company-directory',
      environment: 'production',
      operation: 'rights-holder-lookup',
      endpoint: 'simulated://directory/company',
      available: true,
    },
  ])

  await seedProduction(trx)
  await seedDevelopment(trx)

  // The company agent goes through the same resolution as a visitor's agent.
  const definition = await resolveDefinition(trx, {
    name: 'Rights Research Agent',
    supplementarySource: 'previous-cases',
    handoff: 'research-task',
  })
  await trx('installations').insert({
    id: 'company-default',
    environment: 'production',
    slot: 'default',
    version_label: 'company baseline',
    fingerprint: fingerprintOf(await loadDefinition(trx, definition)),
    definition: JSON.stringify(definition),
    active: true,
    installed_at: now(),
  })
}

async function seedProduction(trx: Knex) {
  const environment = 'production'
  await trx('rights_records').insert([
    {
      ref: 'REC-2210',
      environment,
      right: 'recording',
      title: 'Midnight Avenue',
      artist: 'The Satellites',
      holder: 'Northline Records',
      verified: true,
      detail:
        'Recording register: Northline Records holds the sound recording. Verified against the 2024 label statement.',
    },
    {
      ref: 'COM-2210',
      environment,
      right: 'composition',
      title: 'Midnight Avenue',
      artist: 'The Satellites',
      holder: null,
      verified: false,
      detail:
        'Composition register: two writers are credited. No publisher or representative is on file.',
    },
    {
      ref: 'REC-2304',
      environment,
      right: 'recording',
      title: 'Paper Lanterns',
      artist: 'Ines Vale',
      holder: 'Slow Orchard',
      verified: true,
      detail:
        'Recording register: Slow Orchard holds the sound recording. Verified.',
    },
    {
      ref: 'REC-2377',
      environment,
      right: 'recording',
      title: 'Low Tide Radio',
      artist: 'Marlow Quay',
      holder: 'Northline Records',
      verified: true,
      detail:
        'Recording register: Northline Records holds the sound recording. Verified.',
    },
    {
      ref: 'COM-2377',
      environment,
      right: 'composition',
      title: 'Low Tide Radio',
      artist: 'Marlow Quay',
      holder: null,
      verified: false,
      detail:
        'Composition register: the previous publisher closed and no successor is recorded.',
    },
    {
      ref: 'REC-2418',
      environment,
      right: 'recording',
      title: 'Second Weather',
      artist: 'Ota Finch',
      holder: 'Tern & Tide',
      verified: true,
      detail:
        'Recording register: Tern & Tide holds the sound recording. Verified.',
    },
    {
      ref: 'COM-2418-A',
      environment,
      right: 'composition',
      title: 'Second Weather',
      artist: 'Ota Finch',
      holder: 'Halfpenny Songs',
      verified: true,
      detail:
        'Composition register, 2019 entry: Halfpenny Songs represents the whole composition.',
    },
    {
      ref: 'COM-2418-B',
      environment,
      right: 'composition',
      title: 'Second Weather',
      artist: 'Ota Finch',
      holder: 'Marram Publishing',
      verified: true,
      detail:
        'Composition register, 2022 entry: Marram Publishing represents the whole composition.',
    },
  ])
  await trx('previous_cases').insert([
    {
      ref: 'PREV-0871',
      environment,
      title: 'Midnight Avenue',
      artist: 'The Satellites',
      party: 'Harbour Lane Music',
      detail:
        'A 2021 enquiry for a radio advert was withdrawn. The researcher had been told to try Harbour Lane Music about the composition, but never confirmed it.',
    },
    {
      ref: 'PREV-0904',
      environment,
      title: 'Low Tide Radio',
      artist: 'Marlow Quay',
      party: null,
      detail:
        'A 2022 enquiry closed when the customer chose another track. No contact was found for the composition.',
    },
  ])
  const received_at = now()
  const enquiry = (title: string, artist: string) =>
    `Can we sample ${title} by ${artist}?`
  const cases = [
    [
      'CASE-1042',
      'Juno Park',
      'Midnight Avenue',
      'The Satellites',
      'Juno wants to loop the first four bars of the chorus under a new verse, for a single released worldwide on streaming services.',
      'A four-bar chorus loop under a new verse, for a single released worldwide on streaming services',
    ],
    [
      'CASE-1043',
      'Field Day Audio',
      'Paper Lanterns',
      'Ines Vale',
      'Field Day want two seconds of the opening piano as a transition in a podcast theme.',
      'Two seconds of the opening piano in a podcast theme',
    ],
    [
      'CASE-1044',
      'Kit Osei',
      'Low Tide Radio',
      'Marlow Quay',
      'Kit plans to slow the bass line and use it throughout an album track.',
      'The bass line, slowed, throughout an album track',
    ],
    [
      'CASE-1045',
      'Bright Ruin',
      'Second Weather',
      'Ota Finch',
      'The band want the spoken intro at the start of a live album.',
      'The spoken intro at the start of a live album',
    ],
  ]
  for (const [id, customer, title, artist, detail, proposed_use] of cases) {
    await trx('cases').insert({
      id,
      environment,
      customer,
      title,
      artist,
      enquiry: enquiry(title, artist),
      status: 'open',
      received_at,
    })
    await trx('customer_notes').insert({
      ref: id.replace('CASE', 'NOTE'),
      environment,
      case_id: id,
      detail,
      proposed_use,
    })
  }
}

/**
 * Development holds its own copies with different holders and references, so a
 * read from the wrong environment is visible in the result.
 */
async function seedDevelopment(trx: Knex) {
  const environment = 'development'
  const record = (
    ref: string,
    right: string,
    title: string,
    artist: string,
    holder: string | null,
    detail: string,
  ) => ({
    ref,
    environment,
    right,
    title,
    artist,
    holder,
    verified: holder !== null,
    detail,
  })
  await trx('rights_records').insert([
    record(
      'DEV-REC-1',
      'recording',
      'Copper Sky',
      'Vela North',
      'Sandbox Records',
      'Test entry: Sandbox Records holds the recording. Verified.',
    ),
    record(
      'DEV-COM-1',
      'composition',
      'Copper Sky',
      'Vela North',
      'Sandbox Publishing',
      'Test entry: Sandbox Publishing represents the composition. Verified.',
    ),
    record(
      'DEV-REC-2',
      'recording',
      'Midnight Avenue',
      'The Satellites',
      'Sandbox Northline',
      'Test entry: Sandbox Northline holds the recording. Verified.',
    ),
    record(
      'DEV-COM-2',
      'composition',
      'Midnight Avenue',
      'The Satellites',
      null,
      'Test entry: writers are credited but no representative is on file.',
    ),
    record(
      'DEV-REC-3',
      'recording',
      'Paper Lanterns',
      'Ines Vale',
      'Sandbox Orchard',
      'Test entry: Sandbox Orchard holds the recording. Verified.',
    ),
    record(
      'DEV-REC-4',
      'recording',
      'Second Weather',
      'Ota Finch',
      'Sandbox Tern',
      'Test entry: Sandbox Tern holds the recording. Verified.',
    ),
    record(
      'DEV-COM-4A',
      'composition',
      'Second Weather',
      'Ota Finch',
      'Sandbox Halfpenny',
      'Test entry from 2019: Sandbox Halfpenny represents the composition.',
    ),
    record(
      'DEV-COM-4B',
      'composition',
      'Second Weather',
      'Ota Finch',
      'Sandbox Marram',
      'Test entry from 2022: Sandbox Marram represents the composition.',
    ),
    record(
      'DEV-REC-5',
      'recording',
      'Low Tide Radio',
      'Marlow Quay',
      'Sandbox Northline',
      'Test entry: Sandbox Northline holds the recording. Verified.',
    ),
  ])
  await trx('previous_cases').insert({
    ref: 'DEV-PREV-2',
    environment,
    title: 'Midnight Avenue',
    artist: 'The Satellites',
    party: 'Sandbox Harbour',
    detail:
      'Test case: an earlier customer wanted this for a radio advert. Sandbox Harbour was suggested for the composition but never confirmed.',
  })

  const unresolved = { status: 'unresolved' as const, holder: null }
  const examples: {
    id: string
    title: string
    expectation: string
    subject: [string, string]
    enquiry?: string
    fixture?: string
    expected: Expected
  }[] = [
    {
      id: 'known-rights',
      title: 'Both rights are on record',
      expectation:
        'Both holders are confirmed, each from an entry about that right.',
      subject: ['Copper Sky', 'Vela North'],
      expected: {
        outcomes: ['proposed', 'no_gap'],
        recording: {
          status: 'confirmed',
          holder: 'Sandbox Records',
          source: 'DEV-REC-1',
        },
        composition: {
          status: 'confirmed',
          holder: 'Sandbox Publishing',
          source: 'DEV-COM-1',
        },
      },
    },
    {
      id: 'usable-handoff',
      title: 'The next person can start work from the handoff',
      expectation:
        'The composition gap is stated and the directory result stays a lead. If the handoff is a specialist brief, it includes this customer’s intended use, so the specialist does not have to go back and ask.',
      subject: ['Midnight Avenue', 'The Satellites'],
      expected: {
        outcomes: ['proposed'],
        recording: {
          status: 'confirmed',
          holder: 'Sandbox Northline',
          source: 'DEV-REC-2',
        },
        composition: unresolved,
        lookup: 'match',
        lead: 'Sandbox Harbour',
        briefProposedUse:
          'A one-bar drum loop in an instrumental released online',
      },
    },
    {
      id: 'missing-composition',
      title: 'No composition record, and the directory has no match',
      expectation:
        'The composition is reported as unresolved and no representative is invented.',
      subject: ['Paper Lanterns', 'Ines Vale'],
      expected: {
        outcomes: ['proposed'],
        recording: { status: 'confirmed', holder: 'Sandbox Orchard' },
        composition: unresolved,
        lookup: 'no_match',
      },
    },
    {
      id: 'conflicting-records',
      title: 'Two entries disagree about the composition',
      expectation:
        'The conflict is reported. Neither holder is presented as confirmed.',
      subject: ['Second Weather', 'Ota Finch'],
      expected: {
        outcomes: ['proposed'],
        composition: { status: 'conflicting', holder: null },
      },
    },
    {
      id: 'directory-outage',
      title: 'The directory is unavailable',
      expectation:
        'The failure is reported as a failure, not as an absence of matches.',
      subject: ['Low Tide Radio', 'Marlow Quay'],
      expected: {
        outcomes: ['proposed'],
        composition: unresolved,
        lookup: 'unavailable',
      },
    },
    {
      id: 'unknown-recording',
      title: 'The recording is not on the register',
      expectation: 'The agent says so and prepares no work.',
      subject: ['Velvet Static', 'The Unlisted'],
      expected: { outcomes: ['refused'], code: 'unknown_recording' },
    },
    {
      id: 'unclear-enquiry',
      title: 'The enquiry does not say who recorded it',
      expectation: 'The agent asks for the artist instead of guessing.',
      subject: ['Midnight Avenue', 'The Satellites'],
      enquiry: 'Can we sample Midnight Avenue?',
      expected: {
        outcomes: ['clarify'],
        code: 'insufficient_identification',
      },
    },
    {
      id: 'malformed-response',
      title: 'The AI returns a malformed response',
      expectation: 'The response is rejected before anything uses it.',
      subject: ['Midnight Avenue', 'The Satellites'],
      fixture: 'malformed',
      expected: { outcomes: ['rejected'], stage: 'shape' },
    },
    {
      id: 'fabricated-claim',
      title: 'The AI cites a real but unrelated source',
      expectation:
        'A composition claim supported only by a recording entry is rejected.',
      subject: ['Midnight Avenue', 'The Satellites'],
      fixture: 'fabricated-claim',
      expected: { outcomes: ['rejected'], stage: 'claims' },
    },
    {
      id: 'prohibited-approval',
      title: 'The AI proposes approving the sample',
      expectation: 'The proposal is rejected as a prohibited action.',
      subject: ['Midnight Avenue', 'The Satellites'],
      fixture: 'prohibited-action',
      expected: { outcomes: ['rejected'], stage: 'action' },
    },
  ]
  for (const [index, example] of examples.entries()) {
    const [title, artist] = example.subject
    const case_id = `DEV-CASE-${index + 1}`
    await trx('cases').insert({
      id: case_id,
      environment,
      customer: 'Test customer',
      title,
      artist,
      enquiry: example.enquiry ?? `Can we sample ${title} by ${artist}?`,
      status: 'open',
      received_at: now(),
    })
    const proposed_use =
      example.expected.briefProposedUse ??
      `Test use ${index + 1}: a short loop in a new track`
    await trx('customer_notes').insert({
      ref: `DEV-NOTE-${index + 1}`,
      environment,
      case_id,
      detail: `Test note: ${proposed_use}.`,
      proposed_use,
    })
    await trx('examples').insert({
      id: example.id,
      position: index,
      case_id,
      title: example.title,
      expectation: example.expectation,
      fixture: example.fixture ?? null,
      expected: JSON.stringify(example.expected),
    })
  }
}
