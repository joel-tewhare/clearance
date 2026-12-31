import { randomUUID } from 'node:crypto'

/**
 * One row naming the demonstration in progress. A reset gives it a new id, so
 * work started before the reset can be recognised and refused.
 *
 * @param {import('knex').Knex} knex
 */
export async function up(knex) {
  await knex.schema.createTable('demonstration', (t) => {
    t.string('id').primary()
  })
  await knex('demonstration').insert({ id: randomUUID() })
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.schema.dropTable('demonstration')
}
