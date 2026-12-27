// A production deploy, and the store binary's build, say which secrets the
// production workers lack and what does not work without them. They warn and
// never stop. The table of names is held to each worker's Env, so a new
// setting cannot be forgotten in it.

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { experimental_readRawConfig } from 'wrangler'
import { parse } from 'yaml'
import { findings, WORKERS } from './check-prod-secrets.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SCRIPT = join(ROOT, 'scripts/check-prod-secrets.mjs')
const { api, site, jam } = WORKERS

/** Every name a worker must hold for nothing to be said. */
const full = (worker) => [
  ...Object.keys(worker.needed),
  ...Object.keys(worker.review),
]

/** What `wrangler secret list --format json` prints for these names. */
const listOf = (names) =>
  JSON.stringify(names.map((name) => ({ name, type: 'secret_text' })))

/** Workers that lack nothing. A test puts the list it is about on top. */
const ALL_WELL = {
  api: listOf(full(api)),
  site: listOf(full(site)),
  jam: listOf(full(jam)),
}

/** The script, with these lists in Cloudflare's place. */
function run(lists, args = [], environment = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'prod-secrets-'))
  try {
    const files = Object.entries(lists).flatMap(([key, text]) => {
      const file = join(dir, `${key}.json`)
      writeFileSync(file, text)
      return [`--${key}`, file]
    })
    return spawnSync(process.execPath, [SCRIPT, ...args, ...files], {
      encoding: 'utf8',
      env: { ...process.env, GITHUB_ACTIONS: '', ...environment },
    })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

test('says nothing while every secret is there', () => {
  assert.deepEqual(findings(api, full(api), { store: true }), [])
  assert.deepEqual(findings(site, full(site), { store: true }), [])
  assert.deepEqual(findings(jam, full(jam), { store: true }), [])
})

test('names the missing secret, what breaks without it and how to set it', () => {
  const names = full(api).filter((name) => name !== 'REVENUECAT_WEBHOOK_AUTH')

  assert.deepEqual(findings(api, names), [
    'The production API worker has no REVENUECAT_WEBHOOK_AUTH. A singer pays for the subscription in the app and gets no songs. Set it with: pnpm exec wrangler secret put REVENUECAT_WEBHOOK_AUTH --config workers/db-worker/wrangler.jsonc --env prod',
  ])
})

test('asks for what only a store review needs beside the store build alone', () => {
  const names = Object.keys(api.needed)

  assert.deepEqual(findings(api, names), [])
  const asked = findings(api, names, { store: true })
  assert.equal(asked.length, 2)
  assert.match(asked[0], /REVENUECAT_SANDBOX_ON_PRODUCTION/)
  assert.match(asked[1], /REVIEW_ACCESS_CODE_SHA256/)
})

test('takes the older name of the import endpoint', () => {
  const names = [
    ...full(site).filter((name) => name !== 'RUNPOD_ENDPOINT_ID_GPU'),
    'RUNPOD_ENDPOINT_ID',
  ]

  assert.deepEqual(findings(site, names), [])
})

test('says when production holds a switch that is for dev only', () => {
  const [line, ...rest] = findings(api, [...full(api), 'EMAIL_PREVIEW'])

  assert.deepEqual(rest, [])
  assert.match(line, /has EMAIL_PREVIEW, which is for dev only/)
  assert.match(line, /secret delete EMAIL_PREVIEW/)
})

test('warns on the run page and never fails the run', () => {
  const result = run({ ...ALL_WELL, api: listOf(['JWT_SECRET']) }, [], {
    GITHUB_ACTIONS: 'true',
  })

  assert.equal(result.status, 0, result.stderr)
  const lines = result.stdout.trim().split('\n')
  // All but JWT_SECRET are missing. The three that guard something are one line.
  assert.equal(lines.length, Object.keys(api.needed).length - 1 - 3 + 1)
  for (const line of lines) {
    assert.match(line, /^::warning title=Production secrets::The production /)
  }
})

test('a run page, which anybody can read, only counts what guards production', () => {
  const lists = {
    ...ALL_WELL,
    api: listOf([
      ...full(api).filter(
        (name) => name !== 'ACCESS_AUD' && name !== 'FREE_SONG_EMAIL_SECRET',
      ),
      'TESTING_PROVISION_KEY',
    ]),
  }
  const onThePage = run(lists, [], { GITHUB_ACTIONS: 'true' }).stdout
  assert.equal(
    onThePage.trim(),
    '::warning title=Production secrets::The production API worker has 3 settings to look at that are not named here, because anybody can read this page. See them with: node scripts/check-prod-secrets.mjs',
  )

  const byHand = run(lists).stdout
  assert.match(byHand, /has no ACCESS_AUD\. The admin routes/)
  assert.match(byHand, /has no FREE_SONG_EMAIL_SECRET\. /)
  assert.match(byHand, /has TESTING_PROVISION_KEY, which is for dev only\./)
  assert.doesNotMatch(byHand, /not named here/)
})

test('says so when Cloudflare gave no list, and checks the other workers', () => {
  const result = run({
    ...ALL_WELL,
    api: 'Authentication error',
    site: listOf([]),
  })

  assert.equal(result.status, 0, result.stderr)
  assert.match(
    result.stdout,
    /Could not read which secrets the production API worker has/,
  )
  assert.match(
    result.stdout,
    /The production site worker has no RUNPOD_API_KEY/,
  )
})

test('says it when all is well', () => {
  const result = run(ALL_WELL, ['--store'])

  assert.equal(result.stdout.trim(), 'The production secrets are all set.')
})

/** The text settings of a worker's Env, by name. */
function settingsOf(worker) {
  const source = readFileSync(join(ROOT, worker.env), 'utf8')
  const start = source.indexOf('export interface Env {')
  assert.notEqual(start, -1, `${worker.env} has no Env`)
  const body = source.slice(start, source.indexOf('\n}\n', start))
  return [
    ...body.matchAll(/^ {2}([A-Z][A-Z0-9_]*)\??: (?:string|'true')$/gm),
  ].map((match) => match[1])
}

for (const worker of Object.values(WORKERS)) {
  test(`the ${worker.label}'s table holds every setting wrangler.jsonc does not`, () => {
    const { rawConfig } = experimental_readRawConfig({
      config: join(ROOT, worker.config),
    })
    const vars = Object.keys(rawConfig.env.prod.vars ?? {})
    const settings = settingsOf(worker)
    assert.ok(settings.length > 5, 'Env was not read')
    const secrets = [...full(worker), ...worker.never, ...worker.gated]
    const table = [...secrets, ...worker.optional, ...worker.passed]

    assert.equal(new Set(table).size, table.length, 'a name is in it twice')
    assert.deepEqual(
      settings.filter((name) => !vars.includes(name) && !table.includes(name)),
      [],
      'not in the table',
    )
    assert.deepEqual(
      table.filter((name) => !settings.includes(name)),
      [],
      'the worker reads no such setting',
    )
    // `wrangler secret list` never names a var, so it would read as missing.
    assert.deepEqual(
      secrets.filter((name) => vars.includes(name)),
      [],
      'a var, not a secret',
    )
  })
}

test('the deploy hands the API worker every setting the table leaves to it', () => {
  const steps = Object.values(jobsOf('deploy-db.yml')).flatMap(
    (job) => job.steps ?? [],
  )
  const varName = (line) => {
    const conditional = line.match(
      /^\$\{\{\s*secrets\.([A-Z0-9_]+)\s*!=\s*''\s*&&\s*'([A-Z0-9_]+)'\s*\|\|\s*''\s*\}\}$/,
    )
    if (conditional && conditional[1] === conditional[2]) return conditional[1]
    return line
  }
  const passed = steps.flatMap((step) =>
    (step.with?.vars?.trim().split('\n') ?? []).map((line) =>
      varName(line.trim()),
    ),
  )

  assert.deepEqual(passed, api.passed)
})

test('and the Jam worker what its count takes, once there is a token', () => {
  const { steps } = jobsOf('deploy-jam.yml')['deploy-jam-worker']
  const { with: given, env } = steps.find(
    ({ name }) => name === 'Deploy worker',
  )

  assert.equal(env.RELAY_ACCOUNT_ID, '${{ secrets.CLOUDFLARE_ACCOUNT_ID }}')
  assert.equal(env.RELAY_USAGE_TOKEN, '${{ secrets.RELAY_USAGE_TOKEN }}')
  // The action fails for a secret it has no value for, and nobody could jam.
  assert.deepEqual(
    given.secrets.trim().split('\n'),
    ['RELAY_USAGE_TOKEN', 'RELAY_ACCOUNT_ID'].map(
      (name) => `\${{ secrets.RELAY_USAGE_TOKEN != '' && '${name}' || '' }}`,
    ),
  )
  // Without it the secret would go to the worker without an environment.
  assert.equal(given.environment, '${{ env.DEPLOY_ENV }}')
})

// ── Where it runs ───────────────────────────────────────────

const CLOUDFLARE = {
  CLOUDFLARE_API_TOKEN: '${{ secrets.CLOUDFLARE_API_TOKEN }}',
  CLOUDFLARE_ACCOUNT_ID: '${{ secrets.CLOUDFLARE_ACCOUNT_ID }}',
}

const jobsOf = (workflow) =>
  parse(readFileSync(join(ROOT, '.github/workflows', workflow), 'utf8')).jobs

/** The step that runs it, after the install wrangler comes from. */
function stepOf(job, command) {
  const at = job.steps.findIndex((step) => step.run === command)
  assert.notEqual(at, -1, `nothing runs ${command}`)
  const install = job.steps.findIndex(
    (step) => step.name === 'Install dependencies',
  )
  assert.ok(install !== -1 && install < at)
  return job.steps[at]
}

test('the production deploy says it, and goes on', () => {
  const step = stepOf(
    jobsOf('deploy-db.yml')['check-seller-details'],
    'node scripts/check-prod-secrets.mjs',
  )

  assert.equal(step.if, "env.DEPLOY_ENV == 'prod'")
  assert.equal(step['continue-on-error'], true)
  assert.deepEqual(step.env, CLOUDFLARE)
})

test('the store build says it beside the build, which does not wait', () => {
  const jobs = jobsOf('mercurypitch-mobile.yml')
  const job = jobs['server-secrets']
  const step = stepOf(job, 'node scripts/check-prod-secrets.mjs --store')

  assert.equal(job.if, "inputs.api-target == 'production'")
  assert.equal(job['continue-on-error'], true)
  assert.deepEqual(step.env, CLOUDFLARE)
  assert.equal(jobs.build.needs, 'target-guard')
})
