const environments = ['development', 'production']

/**
 * Environment-specific tables carry an `environment` column and every query
 * against them must filter on it. `guidance` and `catalogue` are deliberately
 * shared and read-only.
 *
 * @param {import('knex').Knex} knex
 */
export async function up(knex) {
  await knex.schema.createTable('personas', (t) => {
    t.string('id').primary()
    t.string('name').notNullable()
    t.string('title').notNullable()
    t.enu('role', ['developer', 'employee']).notNullable()
    t.enu('environment', environments).notNullable()
  })
  await knex.schema.createTable('sessions', (t) => {
    t.string('id').primary()
    t.string('persona_id').notNullable().references('personas.id')
    t.string('created_at').notNullable()
  })

  // Shared company resources
  await knex.schema.createTable('catalogue', (t) => {
    t.string('id').notNullable()
    t.integer('revision').notNullable()
    t.enu('kind', [
      'source',
      'instructions',
      'prompt',
      'workflow',
      'operation',
    ]).notNullable()
    t.string('title').notNullable()
    t.text('body').notNullable()
    t.text('content').notNullable().defaultTo('{}')
    t.boolean('current').notNullable()
    t.boolean('available').notNullable()
    t.primary(['id', 'revision'])
  })
  await knex.schema.createTable('guidance', (t) => {
    t.string('ref').primary()
    t.string('title').notNullable()
    t.text('detail').notNullable()
  })

  // What each environment permits and connects to
  await knex.schema.createTable('environment_policies', (t) => {
    t.enu('environment', environments).notNullable()
    t.string('resource_id').notNullable()
    t.boolean('allowed').notNullable()
    t.primary(['environment', 'resource_id'])
  })
  await knex.schema.createTable('connections', (t) => {
    t.string('id').primary()
    t.enu('environment', environments).notNullable()
    t.string('operation').notNullable()
    t.string('endpoint').notNullable()
    t.boolean('available').notNullable()
    t.unique(['environment', 'operation'])
  })

  // Environment-specific business records
  await knex.schema.createTable('rights_records', (t) => {
    t.string('ref').primary()
    t.enu('environment', environments).notNullable()
    t.enu('right', ['recording', 'composition']).notNullable()
    t.string('title').notNullable()
    t.string('artist').notNullable()
    t.string('holder')
    t.boolean('verified').notNullable()
    t.text('detail').notNullable()
  })
  await knex.schema.createTable('previous_cases', (t) => {
    t.string('ref').primary()
    t.enu('environment', environments).notNullable()
    t.string('title').notNullable()
    t.string('artist').notNullable()
    t.string('party')
    t.text('detail').notNullable()
  })
  await knex.schema.createTable('cases', (t) => {
    t.string('id').primary()
    t.enu('environment', environments).notNullable()
    t.string('customer').notNullable()
    t.string('title').notNullable()
    t.string('artist').notNullable()
    t.text('enquiry').notNullable()
    t.string('status').notNullable()
    t.string('received_at').notNullable()
  })
  await knex.schema.createTable('customer_notes', (t) => {
    t.string('ref').primary()
    t.enu('environment', environments).notNullable()
    t.string('case_id').notNullable().references('cases.id')
    t.text('detail').notNullable()
    t.text('proposed_use')
  })

  // Solution development
  await knex.schema.createTable('examples', (t) => {
    t.string('id').primary()
    t.integer('position').notNullable()
    t.string('case_id').notNullable().references('cases.id')
    t.string('title').notNullable()
    t.text('expectation').notNullable()
    t.string('fixture')
    t.text('expected').notNullable()
  })
  await knex.schema.createTable('drafts', (t) => {
    t.string('id').primary()
    t.string('name').notNullable()
    t.string('supplementary_source').notNullable()
    t.string('handoff').notNullable()
    t.string('updated_at').notNullable()
  })
  await knex.schema.createTable('evaluations', (t) => {
    t.string('id').primary()
    t.string('fingerprint').notNullable()
    t.text('definition').notNullable()
    t.integer('passed').notNullable()
    t.integer('total').notNullable()
    t.string('created_at').notNullable()
  })
  await knex.schema.createTable('versions', (t) => {
    t.string('id').primary()
    t.integer('number').notNullable().unique()
    t.string('fingerprint').notNullable().unique()
    t.text('definition').notNullable()
    t.string('evaluation_id').notNullable().references('evaluations.id')
    t.string('published_at').notNullable()
  })
  await knex.schema.createTable('installations', (t) => {
    t.string('id').primary()
    t.enu('environment', environments).notNullable()
    t.enu('slot', ['default', 'visitor']).notNullable()
    t.string('version_id').references('versions.id')
    t.string('version_label').notNullable()
    t.string('fingerprint').notNullable()
    t.text('definition').notNullable()
    t.boolean('active').notNullable()
    t.string('installed_at').notNullable()
  })
  await knex.raw(
    'create unique index one_active_installation on installations (environment, slot) where active = 1',
  )
  await knex.schema.createTable('deployments', (t) => {
    t.string('id').primary()
    t.string('version_id').notNullable().references('versions.id')
    t.string('installation_id').references('installations.id')
    t.enu('outcome', ['installed', 'blocked']).notNullable()
    t.boolean('rehearsal').notNullable()
    t.text('checks').notNullable()
    t.string('created_at').notNullable()
  })

  // Execution and saved work
  await knex.schema.createTable('runs', (t) => {
    t.string('id').primary()
    t.enu('environment', environments).notNullable()
    t.string('case_id').notNullable().references('cases.id')
    t.string('persona_id').notNullable().references('personas.id')
    t.string('installation_id').references('installations.id')
    t.string('fingerprint').notNullable()
    t.string('outcome').notNullable()
    t.string('code').notNullable()
    t.text('result').notNullable()
    t.string('created_at').notNullable()
  })
  await knex.schema.createTable('evaluation_results', (t) => {
    t.string('evaluation_id').notNullable().references('evaluations.id')
    t.string('example_id').notNullable().references('examples.id')
    t.string('run_id').notNullable().references('runs.id')
    t.boolean('passed').notNullable()
    t.text('comparisons').notNullable()
    t.primary(['evaluation_id', 'example_id'])
  })
  await knex.schema.createTable('proposals', (t) => {
    t.string('id').primary()
    t.string('run_id').notNullable().unique().references('runs.id')
    t.string('case_id').notNullable().references('cases.id')
    t.string('persona_id').notNullable().references('personas.id')
    t.string('installation_id').notNullable().references('installations.id')
    t.string('kind').notNullable()
    t.enu('status', ['pending', 'confirmed', 'declined', 'stale']).notNullable()
    t.text('content').notNullable()
    t.string('evidence_hash').notNullable()
    t.string('created_at').notNullable()
  })
  await knex.schema.createTable('handoffs', (t) => {
    t.string('id').primary()
    t.string('reference').notNullable().unique()
    // The database itself refuses a second handoff for one proposal.
    t.string('proposal_id').notNullable().unique().references('proposals.id')
    t.string('case_id').notNullable().references('cases.id')
    t.string('persona_id').notNullable().references('personas.id')
    t.string('kind').notNullable()
    t.text('content').notNullable()
    t.string('created_at').notNullable()
  })
  await knex.schema.createTable('events', (t) => {
    t.string('id').primary()
    t.enu('environment', environments).notNullable()
    t.string('persona_id').references('personas.id')
    t.string('case_id').references('cases.id')
    t.string('kind').notNullable()
    t.text('summary').notNullable()
    t.string('created_at').notNullable()
  })
}

/** Children first, so foreign keys hold while tables are emptied or dropped. */
export const tablesChildFirst = [
  'events',
  'handoffs',
  'proposals',
  'evaluation_results',
  'runs',
  'deployments',
  'installations',
  'versions',
  'evaluations',
  'drafts',
  'examples',
  'customer_notes',
  'cases',
  'previous_cases',
  'rights_records',
  'connections',
  'environment_policies',
  'guidance',
  'catalogue',
  'sessions',
  'personas',
]

export async function down(knex) {
  for (const table of tablesChildFirst) await knex.schema.dropTable(table)
}
