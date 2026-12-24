import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { parse } from 'yaml'

const KEYS = { RELAY_USAGE_TOKEN: 'may-read', RELAY_ACCOUNT_ID: 'a'.repeat(32) }

/** Runs the check with `answer` in place of Cloudflare's. */
function check(answer, env = KEYS) {
  const standIn = `globalThis.fetch = async () => Response.json(${JSON.stringify(answer)})`
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [
      '--import',
      `data:text/javascript,${encodeURIComponent(standIn)}`,
      'scripts/check-relay-count.mjs',
    ],
    { env: { PATH: process.env.PATH, ...env }, encoding: 'utf8' },
  )
  return { status, said: stdout + stderr }
}

const sum = { egressBytes: 123_456_789 }
const account = {
  month: [{ sum }],
  today: [{ sum }],
  busiest: [{ dimensions: { username: 'somebody' }, sum }],
}

test('an answer passes, and the log names neither amounts nor accesses', () => {
  const { status, said } = check({ data: { viewer: { accounts: [account] } } })
  assert.equal(status, 0)
  assert.match(said, /Answer 3 after \d+ ms\. Busiest today: [0-9a-f]{8}\n/)
  assert.doesNotMatch(said, /123|somebody/)
})

test('a key that may not read, an error and a missing key all fail', () => {
  const noAccess = check({ data: { viewer: { accounts: [] } } })
  assert.equal(noAccess.status, 1)
  assert.match(noAccess.said, /No count: no access to the account/)
  const refused = check({ data: null, errors: [{ message: 'too wide' }] })
  assert.equal(refused.status, 1)
  assert.match(refused.said, /No count: too wide/)
  assert.equal(check({}, {}).status, 1)
})

test('a new question is asked before it is merged', () => {
  const { on, jobs } = parse(
    readFileSync('.github/workflows/relay-count.yml', 'utf8'),
  )
  assert.equal(on.push.branches, undefined)
  assert.ok(on.push.paths.includes('workers/jam-worker/src/relay-meter.ts'))
  const { env } = jobs.ask.steps.at(-1)
  assert.deepEqual(Object.keys(env).sort(), Object.keys(KEYS).sort())
})
