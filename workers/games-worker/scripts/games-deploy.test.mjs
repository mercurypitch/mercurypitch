// ============================================================
// Games worker wrangler contract test — routes, bindings & rate-limit isolation
// ============================================================

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const ROOT = fileURLToPath(new URL('../../..', import.meta.url))
const read = (path) => readFileSync(join(ROOT, path), 'utf8')

function wranglerConfig(worker) {
  const path = `workers/${worker}/wrangler.jsonc`
  const { config, error } = ts.parseConfigFileTextToJson(path, read(path))
  assert.equal(error, undefined, `${path} does not parse`)
  return config
}

const games = wranglerConfig('games-worker')
const party = wranglerConfig('party-worker')
const db = wranglerConfig('db-worker')
const jam = wranglerConfig('jam-worker')

test('dev and prod games-worker envs mirror every top-level binding', () => {
  const bindings = (cfg) => ({
    objects: cfg.durable_objects.bindings,
    migrations: cfg.migrations,
    limits: cfg.ratelimits.map(({ name, simple }) => ({ name, simple })),
    varKeys: Object.keys(cfg.vars ?? {}).sort(),
  })
  for (const env of ['dev', 'prod']) {
    assert.deepEqual(bindings(games.env[env]), bindings(games), env)
  }
  assert.equal(games.vars.GAMES_DEV_FEATURES, '1')
  assert.equal(games.env.dev.vars.GAMES_DEV_FEATURES, '1')
  assert.equal(games.env.prod.vars.GAMES_DEV_FEATURES, '0')
})

test('games-worker rate limits never collide with party, db, or jam workers', () => {
  const limitsOf = (cfg) =>
    [cfg, ...Object.values(cfg.env ?? {})].flatMap((e) => e.ratelimits ?? [])
  const ids = [games, party, db, jam]
    .flatMap(limitsOf)
    .map((l) => l.namespace_id)
  assert.deepEqual([...new Set(ids)], ids)
})

test('every games path is routed on dev and prod without overlapping karaoke', () => {
  const isRouted = ({ routes }, addr) =>
    routes.some(({ pattern }) =>
      pattern.endsWith('*')
        ? addr.startsWith(pattern.slice(0, -1))
        : addr === pattern,
    )
  for (const [env, host] of [
    ['dev', 'dev.mercurypitch.com'],
    ['prod', 'mercurypitch.com'],
  ]) {
    const site = games.env[env]
    for (const p of [
      '/games',
      '/games/tv?game=debate',
      '/games/join',
      '/G/ABCD2345',
      '/GH/ABCD2345/TOKEN',
      '/api/games',
      '/api/games/ABCD2345/ws',
    ]) {
      assert.ok(isRouted(site, `${host}${p}`), `${env}: missing ${p}`)
    }
    for (const p of ['/tv', '/party', '/P/ABCD2345', '/api/party', '/']) {
      assert.ok(!isRouted(site, `${host}${p}`), `${env}: overlaps ${p}`)
    }
  }
})

test('games-worker CSP connect-src permits configured dev and prod APP_API origins', () => {
  const headers = read('workers/games-worker/public/_headers')
  const match = /connect-src\s+([^;]+);/.exec(headers)
  assert.ok(match !== null, 'missing connect-src directive in _headers')
  const connectSrc = match[1]
  for (const env of ['dev', 'prod']) {
    const api = games.env[env].vars.APP_API
    assert.ok(
      connectSrc.includes(api),
      `_headers connect-src missing ${env} APP_API (${api})`,
    )
  }
})
