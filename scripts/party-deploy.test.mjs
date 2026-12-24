// The karaoke party on the dev site: a Worker of its own that shares the app's
// address by routes. A named wrangler environment inherits no bindings, and a
// path without a route goes to the app without a word, so both are held here.

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { parse } from 'yaml'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path) => readFileSync(join(ROOT, path), 'utf8')

function wranglerConfig(worker) {
  const path = `workers/${worker}/wrangler.jsonc`
  const { config, error } = ts.parseConfigFileTextToJson(path, read(path))
  assert.equal(error, undefined, `${path} does not parse`)
  return config
}

const party = wranglerConfig('party-worker')
const dev = party.env.dev
const HOST = 'dev.mercurypitch.com'

/** Whether a route takes the address, matched with its query, as Cloudflare
 * does. */
const isRouted = (address) =>
  dev.routes.some(({ pattern }) =>
    pattern.endsWith('*')
      ? address.startsWith(pattern.slice(0, -1))
      : address === pattern,
  )

test('the dev party has every binding the worker reads', () => {
  const names = (config) => ({
    objects: config.durable_objects.bindings.map((each) => each.name),
    limits: config.ratelimits.map((each) => each.name),
    vars: Object.keys(config.vars),
  })
  assert.deepEqual(names(dev), names(party))
  assert.deepEqual(dev.migrations, party.migrations)
})

test('Jam’s worker has the same on every address', () => {
  const { env, ...home } = wranglerConfig('jam-worker')
  const bindings = ({ durable_objects, migrations, ratelimits }) => ({
    durable_objects,
    migrations,
    limits: ratelimits.map(({ name, simple }) => ({ name, simple })),
  })
  for (const config of [env.dev, env.prod])
    assert.deepEqual(bindings(config), bindings(home))
  const classes = home.migrations.flatMap((each) => [
    ...(each.new_classes ?? []),
    ...(each.new_sqlite_classes ?? []),
  ])
  assert.deepEqual(
    classes,
    home.durable_objects.bindings.map((each) => each.class_name),
  )
})

test('the relay is lent by Jam’s dev worker, which exports it', () => {
  const jam = wranglerConfig('jam-worker')
  const [relay, ...others] = dev.services
  assert.deepEqual(others, [])
  assert.equal(relay.binding, 'RELAY')
  assert.equal(relay.service, jam.env.dev.name)
  assert.match(
    read('workers/jam-worker/src/index.ts'),
    new RegExp(`^export \\{[^}]*\\b${relay.entrypoint}\\b`, 'm'),
  )
  // A home network has no such worker, and needs none.
  assert.equal(party.services, undefined)
})

test('no two rate limits share a counter', () => {
  const limitsOf = (config) =>
    [config, ...Object.values(config.env ?? {})].flatMap(
      (each) => each.ratelimits ?? [],
    )
  const ids = ['party-worker', 'db-worker', 'jam-worker']
    .map(wranglerConfig)
    .flatMap(limitsOf)
    .map((each) => each.namespace_id)
  assert.deepEqual([...new Set(ids)], ids)
})

test('every address of the party reaches it on the dev site', () => {
  // `/` stays the app's. The party answers it only on an address of its own.
  const own = party.assets.run_worker_first
    .filter((path) => path !== '/')
    .map((path) => path.replace(/\*$/, ''))
  const addresses = [
    ...own,
    '/tv?debug=1',
    '/P/ABCD2345',
    '/H/ABCD2345/TOKEN',
    '/party',
    '/party/privacy',
    '/party/build/tv.js',
    '/api/party',
    '/api/party/ABCD2345/ws?k=1',
  ].filter((path) => path !== '/api/')
  for (const path of addresses)
    assert.ok(isRouted(`${HOST}${path}`), `${path} goes to the app`)
  for (const path of ['/', '/api/share', '/api/jam', '/karaoke'])
    assert.ok(!isRouted(`${HOST}${path}`), `${path} goes to the party`)
})

test('the dev logs keep no address, which can hold a host key', () => {
  const { enabled, logs } = dev.observability
  assert.equal(enabled, false)
  assert.equal(logs.invocation_logs, false)
})

test('a merge deploys the newest main to dev, one run at a time', () => {
  const workflow = parse(read('.github/workflows/deploy-party.yml'))
  assert.equal(workflow.concurrency['cancel-in-progress'], false)
  // The relay's entrypoint has to be there before a binding to it.
  const jam = workflow.jobs['deploy-jam-worker']
  assert.equal(jam.uses, './.github/workflows/deploy-jam.yml')
  assert.equal(jam.with.environment, 'dev')
  const { needs, steps } = workflow.jobs['deploy-party-worker']
  assert.equal(needs, 'deploy-jam-worker')
  const step = (name) => steps.find((each) => each.name === name)
  assert.match(step('Checkout code').with.ref, /'push' && 'main'/)
  assert.equal(step('Deploy worker').with.command, 'deploy --env dev')
})
