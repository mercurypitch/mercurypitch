// Party games on the dev site and on the live one: a Worker of its own that
// shares the app's address by routes. A named wrangler environment inherits no
// bindings, and a path without a route goes to the app without a word, so both
// are held here. So is the way onto the live site: only behind a release tag,
// after the site and database release, and from the tag's own commit.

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

const games = wranglerConfig('games-worker')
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

test('each site’s games worker has every binding the worker reads', () => {
  const bindings = (config) => ({
    objects: config.durable_objects.bindings,
    migrations: config.migrations,
    limits: config.ratelimits.map(({ name, simple }) => ({ name, simple })),
  })
  for (const { env } of SITES)
    assert.deepEqual(bindings(games.env[env]), bindings(games), env)
})

test('the two sites’ games workers are two Workers, and a home’s is neither', () => {
  const names = SITES.map(({ env }) => games.env[env].name)
  assert.deepEqual(names, ['mercury-pitch-games-dev', 'mercury-pitch-games'])
  assert.ok(!names.includes(games.name))
})

test('the two sites’ games workers are set up alike', () => {
  const [dev, prod] = SITES.map(({ env, host }) => {
    const { routes, ...rest } = games.env[env]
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

test('every address of party games reaches it on both sites', () => {
  // `/` stays the app's. The games worker answers it only on a home address.
  const own = games.assets.run_worker_first
    .filter((path) => path !== '/')
    .map((path) => path.replace(/\*$/, ''))
  const addresses = [
    ...own,
    '/games',
    '/games/',
    '/games/tv?game=debate',
    '/games/tv?game=quiz',
    '/games/join',
    '/games/build/tv.js',
    '/games/build/art/debate/tajkun.webp',
    '/G/ABCD2345',
    '/GH/ABCD2345/TOKEN',
    '/api/games',
    '/api/games/ABCD2345/ws',
  ].filter((path) => path !== '/api/')
  for (const { env, host } of SITES) {
    const site = games.env[env]
    for (const path of addresses)
      assert.ok(
        isRouted(site, `${host}${path}`),
        `${env}: ${path} is not routed to games-worker`,
      )
    for (const path of [
      '/',
      '/tv',
      '/party',
      '/api/party',
      '/api/jam',
      '/api/share',
    ])
      assert.ok(!isRouted(site, `${host}${path}`), `${env}: ${path} is taken`)
    for (const { pattern } of site.routes)
      assert.ok(pattern.startsWith(`${host}/`), `${env}: ${pattern}`)
  }
})

test('nobody finds the games hub before what stands behind it', () => {
  // wrangler may set the routes one by one, in this order.
  assert.equal(
    games.env.dev.routes.at(-1).pattern,
    'dev.mercurypitch.com/games*',
  )
  assert.equal(games.env.prod.routes.at(-1).pattern, 'mercurypitch.com/games*')
})

test('the games logs keep no address, which can hold a host key', () => {
  for (const { env } of SITES) {
    const { enabled, logs } = games.env[env].observability
    assert.equal(enabled, false, env)
    assert.equal(logs.invocation_logs, false, env)
  }
})

test('a merge deploys the newest main to dev, one run at a time', () => {
  const { on, concurrency, jobs } = workflow('deploy-games.yml')
  assert.deepEqual(on.push.branches, ['main'])
  assert.equal(on.push.tags, undefined)
  assert.equal(concurrency['cancel-in-progress'], false)
  assert.equal(
    concurrency.group,
    "deploy-games-${{ inputs.environment || 'dev' }}",
  )
  const { env, steps } = jobs['deploy-games-worker']
  assert.equal(env.DEPLOY_ENV, "${{ inputs.environment || 'dev' }}")
  const step = (name) => steps.find((each) => each.name === name)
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

test('a run of an older release leaves party games alone', () => {
  const { steps } = workflow('deploy-games.yml').jobs['deploy-games-worker']
  const { run } = steps.find(
    (each) => each.name === 'Check that this is the newest release',
  )
  const cwd = mkdtempSync(join(tmpdir(), 'games-release-'))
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

test('only a release puts party games on the live site, after the app and DB', () => {
  // By hand there is no production to choose.
  const { on } = workflow('deploy-games.yml')
  assert.equal(on.workflow_dispatch, null)
  assert.deepEqual(Object.keys(on.workflow_call.inputs), ['environment'])

  const callers = readdirSync(join(ROOT, '.github/workflows'))
    .filter((name) => /\.ya?ml$/.test(name))
    .flatMap((name) =>
      Object.entries(workflow(name).jobs)
        .filter(([, { uses }]) => uses?.includes('deploy-games.yml'))
        .map(([job]) => `${name} ${job}`),
    )
  assert.deepEqual(callers, ['build.yml deploy-games-prod'])

  const build = workflow('build.yml')
  const release = build.jobs['deploy-games-prod']
  assert.equal(
    release.if,
    "startsWith(github.ref, 'refs/tags/v') && github.event_name == 'push'",
  )
  assert.deepEqual(release.with, { environment: 'prod' })
  assert.equal(release.secrets, 'inherit')
  assert.deepEqual(release.needs, ['deploy-db-prod', 'build-and-deploy'])
  // Nothing in the release waits for party games.
  for (const [name, { needs = [] }] of Object.entries(build.jobs))
    assert.ok(![needs].flat().includes('deploy-games-prod'), name)
})
