// Runs the registered actions in mcp.json on a real D1 built from migrations.json.
// Add a test here for every action you add: who may use it, and what nobody else can see or change.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { openApp } from '@proappstore/cli/testing'

let app
before(async () => { app = await openApp() })
after(() => app.close()) // prints the actions no test called

test('a person sees their own items and nobody else does', async () => {
  await app.call('create_item', 'alice', { title: 'Milk' })
  const { rows } = await app.call('list_items', 'alice')
  assert.deepEqual(rows.map((r) => r.title), ['Milk'])
  assert.equal((await app.call('get_item', 'alice', { id: rows[0].id })).rows.length, 1)

  assert.deepEqual((await app.call('list_items', 'bob')).rows, [])
  assert.deepEqual((await app.call('get_item', 'bob', { id: rows[0].id })).rows, [])
})

test('items need a sign-in', async () => {
  await assert.rejects(app.call('list_items', null), { status: 401 })
})
