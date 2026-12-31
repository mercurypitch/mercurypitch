// The karaoke party on the dev site and on the live one: a Worker of its own
// that shares the app's address by routes. A named wrangler environment
// inherits no bindings, and a path without a route goes to the app without a
// word, so both are held here. So is the way onto the live site: only behind a
// release tag, after the app and Jam, and from the tag's own commit.

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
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

const workflow = (name) => parse(read(`.github/workflows/${name}`))

const party = wranglerConfig('party-worker')
const games = wranglerConfig('games-worker')
const jam = wranglerConfig('jam-worker')
const db = wranglerConfig('db-worker')
const SITES = [
  { env: 'dev', host: 'dev.mercurypitch.com' },
  { env: 'prod', host: 'mercurypitch.com' },
]

/** Whether a route takes the address, matched with its query, as Cloudflare
 * does. */
const isRouted = ({ routes }, address) =>
  routes.some(({ pattern }) =>
    pattern.endsWith('*')
      ? address.startsWith(pattern.slice(0, -1))
      : address === pattern,
  )

test('each site’s party has every binding the worker reads', () => {
  const bindings = (config) => ({
    objects: config.durable_objects.bindings,
    migrations: config.migrations,
    limits: config.ratelimits.map(({ name, simple }) => ({ name, simple })),
    vars: Object.keys(config.vars),
  })
  for (const { env } of SITES)
    assert.deepEqual(bindings(party.env[env]), bindings(party), env)
})

test('each site’s party asks that site’s own server', () => {
  for (const { env } of SITES)
    assert.equal(
      party.env[env].vars.APP_API,
      db.env[env].vars.PUBLIC_API_ORIGIN,
      env,
    )
})

test('the phone app joins parties on every site, and nobody else does', () => {
  const source = read('src/lib/native-app-cors.ts')
  const list = /NATIVE_APP_ORIGINS[^=]*= \[([^\]]*)\]/.exec(source)[1]
  const origins = [...list.matchAll(/'([^']+)'/g)].map(([, origin]) => origin)
  assert.equal(origins.length, 2)
  assert.deepEqual(party.vars.APP_ORIGINS, origins)
  assert.deepEqual(party.env.dev.vars.APP_ORIGINS, origins)
  assert.deepEqual(party.env.prod.vars.APP_ORIGINS, origins)
})

test('the two sites’ parties are two Workers, and a home’s is neither', () => {
  const names = SITES.map(({ env }) => party.env[env].name)
  assert.deepEqual(names, ['mercury-pitch-party-dev', 'mercury-pitch-party'])
  assert.ok(!names.includes(party.name))
})

test('the two sites’ parties are set up alike', () => {
  const [dev, prod] = SITES.map(({ env, host }) => {
    const { routes, ...rest } = party.env[env]
    for (const { zone_name } of routes)
      assert.equal(zone_name, 'mercurypitch.com', env)
    return {
      settings: Object.keys(rest).sort(),
      observability: rest.observability,
      paths: routes.map(({ pattern }) => pattern.replace(host, '')).sort(),
    }
  })
  assert.deepEqual(prod, dev)
})

test('Jam’s worker has the same on every address', () => {
  const { env, ...home } = jam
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

test('the relay is lent by the same site’s Jam worker, which exports it', () => {
  for (const { env } of SITES) {
    const [relay, analytics, ...others] = party.env[env].services
    assert.deepEqual(others, [])
    assert.equal(relay.binding, 'RELAY')
    assert.equal(analytics.binding, 'PARTY_ANALYTICS')
    assert.equal(relay.service, jam.env[env].name)
    assert.match(
      read('workers/jam-worker/src/index.ts'),
      new RegExp(`^export \\{[^}]*\\b${relay.entrypoint}\\b`, 'm'),
    )
  }
  // A home network has no such worker, and needs none.
  assert.equal(party.services, undefined)
})

test('what is played is counted by the same site’s DB worker, which exports the way in', () => {
  for (const { env } of SITES)
    for (const worker of [party, games]) {
      const analytics = worker.env[env].services.find(
        ({ binding }) => binding === 'PARTY_ANALYTICS',
      )
      assert.equal(analytics.service, db.env[env].name)
      assert.match(
        read('workers/db-worker/src/index.ts'),
        new RegExp(`^export \\{[^}]*\\b${analytics.entrypoint}\\b`, 'm'),
      )
    }
  // At home nothing is counted.
  assert.equal(games.services, undefined)
})

test('no two rate limits share a counter', () => {
  const limitsOf = (config) =>
    [config, ...Object.values(config.env ?? {})].flatMap(
      (each) => each.ratelimits ?? [],
    )
  const ids = [party, games, db, jam]
    .flatMap(limitsOf)
    .map((each) => each.namespace_id)
  assert.deepEqual([...new Set(ids)], ids)
})

test('every address of the party reaches it on both sites', () => {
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
  for (const { env, host } of SITES) {
    const site = party.env[env]
    for (const path of addresses)
      assert.ok(
        isRouted(site, `${host}${path}`),
        `${env}: ${path} is the app’s`,
      )
    for (const path of ['/', '/api/share', '/api/jam', '/karaoke'])
      assert.ok(!isRouted(site, `${host}${path}`), `${env}: ${path} is taken`)
    // And nothing of the other site's.
    for (const { pattern } of site.routes)
      assert.ok(pattern.startsWith(`${host}/`), `${env}: ${pattern}`)
  }
})

test('nobody finds the TV’s page before what stands behind it', () => {
  // wrangler may set the routes one by one, in this order.
  assert.equal(party.env.prod.routes.at(-1).pattern, 'mercurypitch.com/tv*')
})

test('the logs keep no address, which can hold a host key', () => {
  for (const { env } of SITES) {
    const { enabled, logs } = party.env[env].observability
    assert.equal(enabled, false, env)
    assert.equal(logs.invocation_logs, false, env)
  }
})

test('a merge deploys the newest main to dev, one run at a time', () => {
  const { on, concurrency, jobs } = workflow('deploy-party.yml')
  assert.deepEqual(on.push.branches, ['main'])
  assert.equal(on.push.tags, undefined)
  assert.equal(concurrency['cancel-in-progress'], false)
  // The relay's entrypoint has to be there before a binding to it.
  const prerequisite = jobs['deploy-jam-worker']
  assert.equal(prerequisite.uses, './.github/workflows/deploy-jam.yml')
  assert.equal(prerequisite.with.environment, 'dev')
  const { needs, env, steps } = jobs['deploy-party-worker']
  assert.equal(needs, 'deploy-jam-worker')
  // Without an input, as on a merge or by hand, everything is dev.
  assert.equal(env.DEPLOY_ENV, "${{ inputs.environment || 'dev' }}")
  assert.equal(
    concurrency.group,
    "deploy-party-${{ inputs.environment || 'dev' }}",
  )
  const step = (name) => steps.find((each) => each.name === name)
  // A branch or a tag by name is its newest commit, not the run's. In a
  // release `github` is the tag's push, and this must not become main.
  assert.equal(step('Checkout code').with.ref, '${{ github.ref }}')
  const order = steps.map((each) => each.name)
  const newest = step('Check that this is the newest release')
  assert.equal(newest.if, "env.DEPLOY_ENV == 'prod'")
  assert.ok(order.indexOf(newest.name) < order.indexOf('Deploy worker'))
  assert.equal(
    step('Deploy worker').with.command,
    'deploy --env ${{ env.DEPLOY_ENV }}',
  )
})

test('a run of an older release leaves the party alone', () => {
  const { steps } = workflow('deploy-party.yml').jobs['deploy-party-worker']
  const { run } = steps.find(
    (each) => each.name === 'Check that this is the newest release',
  )
  const cwd = mkdtempSync(join(tmpdir(), 'party-release-'))
  const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null' }
  const sh = (script, more) =>
    spawnSync('bash', ['-c', script], { cwd, env: { ...env, ...more } }).status
  try {
    const made = sh(`set -e
      git init -q . && git remote add origin "$PWD"
      git -c user.name=t -c user.email=t@example.test commit -q --allow-empty -m one
      for tag in v0.9.9 v0.9.10 mp-v1.0.0; do git tag "$tag"; done`)
    assert.equal(made, 0)
    const deploys = (tag) => sh(run, { GITHUB_REF: `refs/tags/${tag}` }) === 0
    assert.ok(deploys('v0.9.10'))
    assert.ok(!deploys('v0.9.9'))
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})

test('only a release puts the party on the live site, after the app and Jam', () => {
  // By hand there is no production to choose.
  const { on, jobs } = workflow('deploy-party.yml')
  assert.equal(on.workflow_dispatch, null)
  assert.deepEqual(Object.keys(on.workflow_call.inputs), ['environment'])

  const callers = readdirSync(join(ROOT, '.github/workflows'))
    .filter((name) => /\.ya?ml$/.test(name))
    .flatMap((name) =>
      Object.entries(workflow(name).jobs)
        .filter(([, { uses }]) => uses?.includes('deploy-party.yml'))
        .map(([job]) => `${name} ${job}`),
    )
  assert.deepEqual(callers, ['build.yml deploy-party-prod'])

  const build = workflow('build.yml')
  const release = build.jobs['deploy-party-prod']
  assert.equal(
    release.if,
    "startsWith(github.ref, 'refs/tags/v') && github.event_name == 'push'",
  )
  assert.deepEqual(release.with, { environment: 'prod' })
  assert.equal(release.secrets, 'inherit')
  // `if` without always() or the like also waits for both to have worked.
  assert.deepEqual(release.needs, ['deploy-db-prod', 'build-and-deploy'])
  assert.equal(build.jobs['deploy-db-prod'].with.environment, 'prod')
  // And nothing in the release waits for the party.
  for (const [name, { needs = [] }] of Object.entries(build.jobs))
    assert.ok(![needs].flat().includes('deploy-party-prod'), name)

  // Jam went out with the release. A second time would restart its rooms.
  assert.equal(jobs['deploy-jam-worker'].if, "inputs.environment != 'prod'")
  assert.equal(
    jobs['deploy-party-worker'].if.replace(/\s+/g, ' ').trim(),
    "${{ !cancelled() && (needs.deploy-jam-worker.result == 'success' || (inputs.environment == 'prod' && needs.deploy-jam-worker.result == 'skipped')) }}",
  )
})

test('the terms and the privacy page are no drafts', () => {
  for (const page of ['terms', 'privacy'])
    assert.doesNotMatch(
      read(`workers/party-worker/public/party/${page}.html`),
      /draft|not yet in force/i,
      page,
    )
})
