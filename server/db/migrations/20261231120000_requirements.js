/**
 * An evaluation records the requirements it was run against, and each result
 * keeps the example as it was then. Earlier evaluations have neither, so they
 * stay on record but cannot qualify a release until the draft is evaluated again.
 *
 * @param {import('knex').Knex} knex
 */
export async function up(knex) {
  await knex.schema.alterTable('evaluations', (t) => {
    t.string('requirements')
  })
  await knex.schema.alterTable('evaluation_results', (t) => {
    t.string('title')
    t.text('expectation')
  })
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.schema.alterTable('evaluation_results', (t) => {
    t.dropColumn('title')
    t.dropColumn('expectation')
  })
  await knex.schema.alterTable('evaluations', (t) => {
    t.dropColumn('requirements')
  })
}
