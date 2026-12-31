// What CI runs for each event, by maff's decision of 30 Oct 2026: a pull
// request runs a smoke tier, main runs the heavy suites, and the native apps
// reach TestFlight only from their release tags. A pull request with every
// surface in scope started 85 jobs, about 300 Linux and 33 macOS runner minutes
// (sample medians, 23 to 30 Oct 2026), and every merge that touched a Beside
// Cue path uploaded a TestFlight build nobody had asked for. These tests hold
// the tiers in place:
//
// - PR Gate's full browser suite and both Beside Cue browser suites never run
//   on a pull request, and still run on main and on a dispatch.
// - A pull request runs the @smoke browser set instead, built the way the full
//   suite is built, and the required `PR Gate` job waits for it.
// - No native workflow runs on a pull request, and no native app uploads to
//   TestFlight from main.
// - A Mercury Pitch run asks for a Mac only where nothing else will do, since
//   GitHub often has none (25 Dec 2026): a release tag for its upload alone,
//   main only when what Xcode builds has changed. A tag's or a branch's run
//   that got no Mac is started again.
// - A pull request's commit is gated once. Marking a draft ready starts nothing,
//   and no job skips a draft.
// - A pull request's scope is its own diff against current main: the first
//   parent of GitHub's test merge, not pull_request.base.sha, which can be
//   older than main (PR 1174 ran the adventure matrix for a skills change that
//   way).
//
// See docs/agent/TESTING.md, "E2E is expensive", for the trade-off.

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, posix } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const GATE = '.github/workflows/pr-gate.yml'
const BUILD = '.github/workflows/build.yml'
const DEPLOY_DB = '.github/workflows/deploy-db.yml'
const DEPLOY_JAM = '.github/workflows/deploy-jam.yml'
const DEPLOY_GAMES = '.github/workflows/deploy-games.yml'
const DEPLOY_PARTY = '.github/workflows/deploy-party.yml'
const CAPACITOR = '.github/workflows/capacitor-app.yml'
const MERCURYPITCH = '.github/workflows/mercurypitch-mobile.yml'
const BESIDE_CUE = '.github/workflows/beside-cue-mobile.yml'
const GAMES = '.github/workflows/beside-cue-games-native.yml'
const ASK_AGAIN = '.github/workflows/ask-for-a-mac-again.yml'
const HEAVY = ['e2e', 'beside-cue-browser', 'beside-cue-adventure-browser']

const readYaml = (path) => parse(readFileSync(join(ROOT, path), 'utf8'))

const truthy = (value) =>
  value !== null &&
  value !== undefined &&
  value !== false &&
  value !== '' &&
  value !== 0

/**
 * Evaluates a GitHub Actions expression, an `if:` or a whole `${{ ... }}`,
 * against a context object. It covers what these conditions use: context
 * paths, string and boolean literals, ==, !=, !, && and || with parentheses.
 * Anything else, a function call included, throws rather than guessing.
 */
function evaluate(source, context) {
  const expression = source.trim().replace(/^\$\{\{([\s\S]*)\}\}$/, '$1')
  const tokens =
    expression.match(
      /'(?:[^']|'')*'|==|!=|&&|\|\||[!()]|[A-Za-z_][\w.-]*|\S/g,
    ) ?? []
  let at = 0
  const peek = () => tokens[at]
  const take = (want) => {
    const token = tokens[at++]
    if (want !== undefined && token !== want)
      throw new Error(`expected ${want} in "${source}", found ${token}`)
    return token
  }
  const primary = () => {
    const token = take()
    if (token === '(') {
      const value = or()
      take(')')
      return value
    }
    if (token === '!') return !truthy(primary())
    if (token?.startsWith("'")) return token.slice(1, -1).replaceAll("''", "'")
    if (token === 'true') return true
    if (token === 'false') return false
    if (token === 'null') return null
    if (/^[A-Za-z_]/.test(token ?? '') && peek() !== '(')
      return (
        token.split('.').reduce((value, key) => value?.[key], context) ?? null
      )
    throw new Error(`unsupported expression "${source}" at ${token}`)
  }
  // GitHub compares strings without regard to case.
  const equal = (left, right) =>
    typeof left === 'string' && typeof right === 'string'
      ? left.toLowerCase() === right.toLowerCase()
      : left === right
  const comparison = () => {
    let left = primary()
    while (peek() === '==' || peek() === '!=') {
      const operator = take()
      const same = equal(left, primary())
      left = operator === '==' ? same : !same
    }
    return left
  }
  const and = () => {
    let left = comparison()
    while (peek() === '&&') {
      take()
      const right = comparison()
      left = truthy(left) ? right : left
    }
    return left
  }
  const or = () => {
    let left = and()
    while (peek() === '||') {
      take()
      const right = and()
      left = truthy(left) ? left : right
    }
    return left
  }
  const value = or()
  if (at !== tokens.length)
    throw new Error(`unexpected ${tokens[at]} in "${source}"`)
  return value
}

const EVERY_SCOPE = {
  root: 'true',
  beside: 'true',
  db: 'true',
  jam: 'true',
  party: 'true',
  games: 'true',
  mercurypitch: 'true',
  install: 'true',
}
const NO_SCOPE = {
  root: 'false',
  beside: 'false',
  db: 'false',
  jam: 'false',
  party: 'false',
  games: 'false',
  mercurypitch: 'false',
  install: 'false',
}

/** The context a PR Gate job's `if:` sees for an event and a scope. */
const gateContext = (event, outputs = EVERY_SCOPE) => ({
  github: { event_name: event, ref_type: 'branch' },
  needs: { scope: { outputs } },
})

const runsOn = (job, context) =>
  job.if === undefined ? true : truthy(evaluate(job.if, context))

/** The workflow's triggers as an object, whichever form `on:` takes. */
function triggersOf(path) {
  const on = readYaml(path).on
  if (typeof on === 'string') return { [on]: null }
  if (Array.isArray(on))
    return Object.fromEntries(on.map((event) => [event, null]))
  return on ?? {}
}

const isBrowserRun = (step) => /\btest:e2e\b/.test(step.run ?? '')

test('the heavy PR Gate jobs never run on a pull request, and still run on main', () => {
  const { jobs } = readYaml(GATE)
  for (const id of HEAVY) {
    assert.ok(jobs[id], `${id} is gone from ${GATE}`)
    assert.equal(
      runsOn(jobs[id], gateContext('pull_request')),
      false,
      `${id} runs on a pull request`,
    )
    assert.equal(
      runsOn(jobs[id], gateContext('push')),
      true,
      `${id} no longer runs on a push to main`,
    )
    assert.equal(
      runsOn(jobs[id], gateContext('workflow_dispatch')),
      true,
      `${id} no longer runs on a dispatch`,
    )
  }
})

test('a browser test that needed a second try leaves its report', () => {
  const { jobs } = readYaml(GATE)
  const playwright = Object.entries(jobs).filter(([, job]) =>
    (job.steps ?? []).some(
      (step) => isBrowserRun(step) || /playwright test/.test(step.run ?? ''),
    ),
  )
  assert.deepEqual(
    playwright.map(([id]) => id).sort(),
    [...HEAVY, 'e2e-smoke'].sort(),
  )
  for (const [id, { steps }] of playwright) {
    const ran = steps.findIndex(
      (step) => isBrowserRun(step) || /playwright test/.test(step.run ?? ''),
    )
    const kept = steps
      .slice(ran)
      .find((step) => /second-try/.test(step.with?.name))
    assert.ok(kept, `${id} keeps no report of a second try`)
    // No failure() in it: GitHub then runs the step only in a green job, and
    // the step before it has the whole report of a red one.
    const [, folder] = /^hashFiles\('(.+)\/trace\/index\.html'\) != ''$/.exec(
      kept.if,
    ) ?? [null, null]
    assert.ok(folder, `${id} keeps it on another sign: ${kept.if}`)
    assert.ok(kept.with.path.includes(`${folder}/index.html`))
    assert.ok(kept.with.path.includes(`${folder}/data/*.zip`))
    assert.ok(kept.with['retention-days'] <= 7)
  }
  // Both configs record the second try, which is what makes the folder.
  for (const config of [
    'playwright.config.ts',
    'apps/beside-cue/playwright.config.ts',
  ])
    assert.match(
      readFileSync(join(ROOT, config), 'utf8'),
      /trace: 'on-first-retry'/,
    )
})

test('on main the browser tests run the whole suite', () => {
  const { jobs } = readYaml(GATE)
  const runs = jobs.e2e.steps.filter(isBrowserRun)
  assert.equal(runs.length, 1)
  assert.doesNotMatch(runs[0].run, /--grep\b/)
})

test('a pull request runs the @smoke set, built the way the full suite is built', () => {
  const { jobs } = readYaml(GATE)
  const smoke = jobs['e2e-smoke']
  assert.ok(smoke, `${GATE} has no e2e-smoke job`)

  assert.equal(runsOn(smoke, gateContext('pull_request')), true)
  assert.equal(
    runsOn(smoke, gateContext('pull_request', NO_SCOPE)),
    false,
    'e2e-smoke runs on a pull request that cannot affect MercuryPitch',
  )
  assert.equal(
    runsOn(smoke, gateContext('push')),
    false,
    'e2e-smoke runs on main',
  )
  assert.equal(runsOn(smoke, gateContext('workflow_dispatch')), false)

  const runs = smoke.steps.filter(isBrowserRun)
  assert.equal(runs.length, 1)
  assert.match(runs[0].run, /--grep @smoke(\s|$)/)
  const shards = smoke.strategy.matrix.shard.length
  assert.ok(
    runs[0].run.includes(`--shard=\${{ matrix.shard }}/${shards}`),
    `the smoke run must split over its ${shards} shards: ${runs[0].run}`,
  )

  // Everything e2e does before and after its test run, e2e-smoke does too:
  // the LFS hydrate, build:e2e with its bundle audits, the browser install.
  const shape = (step) => step.uses ?? step.run
  const own = smoke.steps.map(shape)
  for (const step of jobs.e2e.steps.filter((step) => !isBrowserRun(step)))
    assert.ok(
      own.includes(shape(step)),
      `e2e-smoke lacks e2e's step "${step.name ?? shape(step)}"`,
    )
  assert.ok(own.includes('./.github/actions/lfs-pull'))
  assert.ok(own.includes('pnpm run build:e2e'))

  assert.ok(
    [jobs.gate.needs].flat().includes('e2e-smoke'),
    'gate does not wait for e2e-smoke',
  )
})

test("a pull request walks the phone's first screens in the build a TestFlight tag gets", () => {
  const { jobs } = readYaml(GATE)
  const walk = jobs['mercurypitch-browser']
  assert.ok(walk, `${GATE} has no mercurypitch-browser job`)

  assert.equal(runsOn(walk, gateContext('pull_request')), true)
  assert.equal(runsOn(walk, gateContext('push')), true)
  assert.equal(
    runsOn(walk, gateContext('pull_request', NO_SCOPE)),
    false,
    'the walk runs on a pull request that cannot affect the app',
  )

  const at = (name) => walk.steps.findIndex((step) => step.name === name)
  const build = at('Build the store contents')
  const opened = at('Walk the first screens')
  assert.ok(
    build !== -1 && at('Install Chromium') !== -1,
    'no build or browser',
  )
  assert.ok(
    opened > build && opened > at('Install Chromium'),
    'walked too early',
  )
  assert.match(walk.steps[opened].run, /mercury-pitch-app walk$/)

  // The store column on the dev worker, which is what no variable asks for.
  // The walk must never open a build that names the production worker.
  assert.equal(walk.env, undefined)
  assert.equal(walk.steps[build].env, undefined)
  assert.equal(
    walk.steps[build].run,
    jobs.mercurypitch.steps.find(
      (step) => step.name === 'Build the store contents',
    ).run,
  )
  assert.doesNotMatch(JSON.stringify(walk), /production/)

  // A failed walk is judged from its pictures and trace, and so is one that
  // passed at its second try. Walks that passed at once leave nothing.
  const kept = walk.steps.find((step) =>
    /upload-artifact/.test(step.uses ?? ''),
  )
  assert.equal(kept.if, 'success() || failure()')
  assert.equal(kept.with['if-no-files-found'], 'ignore')
  assert.equal(kept.with.path, walk.steps[opened].env.MERCURYPITCH_WALK_RESULTS)
})

test('a commit of a pull request is gated once, a draft as any other', () => {
  const { on } = readYaml(GATE)
  assert.deepEqual(on.pull_request.types, ['opened', 'synchronize', 'reopened'])

  // A job that skipped drafts would leave a pull request without its checks
  // once it is marked ready, because nothing runs then.
  assert.doesNotMatch(
    readFileSync(join(ROOT, GATE), 'utf8'),
    /pull_request\.draft/,
  )
})

test('PR Gate waits for every other job, and only for jobs that exist', () => {
  const { jobs } = readYaml(GATE)
  const needs = [jobs.gate.needs].flat()
  assert.deepEqual(
    needs.filter((id) => !(id in jobs)),
    [],
    'gate needs a job the workflow does not define',
  )
  assert.deepEqual(
    Object.keys(jobs).filter((id) => id !== 'gate' && !needs.includes(id)),
    [],
    'a job outside gate.needs can fail without failing the required check',
  )
  assert.equal(jobs.gate.if, 'always()')
})

test('PR Gate passes a job skipped by its event, and fails a failed or cancelled one', () => {
  const { jobs } = readYaml(GATE)
  const step = jobs.gate.steps.find((step) => step.run)
  assert.equal(step.env.RESULTS, "${{ join(needs.*.result, ' ') }}")
  const judge = (results) =>
    spawnSync('bash', ['-c', step.run], {
      encoding: 'utf8',
      env: { ...process.env, RESULTS: results },
    }).status
  assert.equal(judge('success skipped skipped success'), 0)
  assert.notEqual(judge('success failure skipped'), 0)
  assert.notEqual(judge('success cancelled'), 0)
})

test('no native workflow runs on a pull request', () => {
  for (const path of [MERCURYPITCH, BESIDE_CUE, GAMES]) {
    const triggers = triggersOf(path)
    for (const event of ['pull_request', 'pull_request_target'])
      assert.ok(!(event in triggers), `${path} runs on ${event}`)
  }
})

test('the mobile workflows still build on main, on their release tags and by hand', () => {
  for (const [path, tag] of [
    [MERCURYPITCH, 'mp-v*'],
    [BESIDE_CUE, 'bc-v*'],
  ]) {
    const triggers = triggersOf(path)
    assert.deepEqual(triggers.push?.branches, ['main'], path)
    assert.deepEqual(triggers.push?.tags, [tag], path)
    assert.ok('workflow_dispatch' in triggers, path)
  }
})

test('the mobile workflows skip web-only release version bumps on main, and build on lockfile or app changes', () => {
  for (const path of [MERCURYPITCH, BESIDE_CUE]) {
    const regex = new RegExp(
      readYaml(path).jobs.build.with['changed-paths-regex'],
    )
    for (const releaseOnly of [
      'CHANGELOG.md',
      'dev-changelog.md',
      'package.json',
    ]) {
      assert.equal(
        regex.test(releaseOnly),
        false,
        `${path} unnecessarily triggers native builds on ${releaseOnly}`,
      )
    }
    assert.equal(
      regex.test('pnpm-lock.yaml'),
      true,
      `${path} must still build when dependencies change in pnpm-lock.yaml`,
    )
  }
})

test('Beside Cue Games Native runs only when dispatched', () => {
  assert.deepEqual(Object.keys(triggersOf(GAMES)), ['workflow_dispatch'])
})

test('TestFlight uploads come only from release tags, for every native app', () => {
  const capacitor = readYaml(CAPACITOR)
  const input = capacitor.on.workflow_call.inputs['testflight-upload-from']
  assert.equal(input.default, 'tags', `${CAPACITOR} must default to tags`)
  const upload = capacitor.jobs['ios-testflight'].env.UPLOAD

  const callers = readdirSync(join(ROOT, '.github/workflows'))
    .filter((name) => /\.ya?ml$/.test(name))
    .map((name) => `.github/workflows/${name}`)
    .flatMap((path) =>
      Object.values(readYaml(path).jobs ?? {})
        .filter((job) => job.uses === `./${CAPACITOR}`)
        .map((job) => [path, job]),
    )
  assert.deepEqual(callers.map(([path]) => path).sort(), [
    BESIDE_CUE,
    MERCURYPITCH,
  ])

  for (const [path, job] of callers) {
    const from = job.with?.['testflight-upload-from'] ?? input.default
    const uploads = (event, refType) =>
      truthy(
        evaluate(upload, {
          github: { event_name: event, ref_type: refType },
          inputs: { 'testflight-upload-from': from },
        }),
      )
    assert.equal(
      uploads('push', 'branch'),
      false,
      `${path} uploads from a push to main`,
    )
    assert.equal(
      uploads('workflow_dispatch', 'branch'),
      false,
      `${path} uploads from a dispatch on a branch`,
    )
    assert.equal(
      uploads('pull_request', 'branch'),
      false,
      `${path} uploads from a pull request`,
    )
    assert.equal(
      uploads('push', 'tag'),
      true,
      `${path} no longer uploads from its release tag`,
    )
  }
})

// A scratch repository for the scope steps, with no global or system git
// configuration, hooks or signing.
const GIT_ENV = {
  GIT_AUTHOR_NAME: 'CI tiers test',
  GIT_AUTHOR_EMAIL: 'ci-tiers@example.invalid',
  GIT_COMMITTER_NAME: 'CI tiers test',
  GIT_COMMITTER_EMAIL: 'ci-tiers@example.invalid',
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
}

function git(dir, ...args) {
  const run = spawnSync(
    'git',
    ['-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args],
    { cwd: dir, encoding: 'utf8', env: { ...process.env, ...GIT_ENV } },
  )
  assert.equal(run.status, 0, `git ${args.join(' ')}: ${run.stderr}`)
  return run.stdout.trim()
}

function commit(dir, files, message) {
  for (const [path, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), body)
  }
  git(dir, 'add', '-A')
  git(dir, 'commit', '-q', '-m', message)
  return git(dir, 'rev-parse', 'HEAD')
}

const BASE_FILES = {
  'README.md': 'base\n',
  'src/app.ts': 'export {}\n',
  'apps/beside-cue/src/app.ts': 'export {}\n',
  '.github/workflows/pr-gate.yml': 'name: PR Gate\n',
}

// What main gained after the pull request branched. On PR 1174 it was a
// pr-gate.yml change and Glassworks commits, and they scoped a skills PR as
// every surface.
const MAIN_MOVES_ON = {
  '.github/workflows/pr-gate.yml': 'name: PR Gate\non: push\n',
  'src/app.ts': 'export const fromMain = 1\n',
  'apps/beside-cue/src/app.ts': 'export const fromMain = 1\n',
}

/**
 * Builds what actions/checkout gives a pull_request run: main moved on after
 * the branch was cut, and HEAD is GitHub's test merge of the pull request into
 * it, with main as the first parent. With `merged: false`, HEAD is the pull
 * request's own commit instead, which has no merge to read a base from.
 */
function pullRequestCheckout(dir, prChanges, { merged = true } = {}) {
  git(dir, 'init', '-q', '-b', 'main')
  const base = commit(dir, BASE_FILES, 'base')
  git(dir, 'checkout', '-q', '-b', 'feature')
  const head = commit(dir, prChanges, 'the pull request')
  if (!merged) return { base, sha: head }
  git(dir, 'checkout', '-q', 'main')
  const main = commit(dir, MAIN_MOVES_ON, 'main moves on')
  git(dir, 'merge', '-q', '--no-ff', '-m', 'test merge', 'feature')
  return { base, main, sha: git(dir, 'rev-parse', 'HEAD') }
}

/**
 * Runs one workflow step's script in `dir`, with its `env:` resolved from
 * `context`, and returns what it wrote to GITHUB_OUTPUT.
 */
function runStep(path, jobId, stepName, dir, context) {
  const step = readYaml(path).jobs[jobId].steps.find(
    (step) => step.name === stepName,
  )
  assert.ok(step, `${path} has no step "${stepName}" in ${jobId}`)
  const env = Object.fromEntries(
    Object.entries(step.env ?? {}).map(([name, value]) => {
      if (!/^\$\{\{[\s\S]*\}\}$/.test(String(value)))
        return [name, String(value)]
      return [name, String(evaluate(value, context) ?? '')]
    }),
  )
  const scratch = mkdtempSync(join(tmpdir(), 'ci-tiers-out-'))
  try {
    const output = join(scratch, 'output')
    writeFileSync(output, '')
    const run = spawnSync('bash', ['-c', step.run], {
      cwd: dir,
      encoding: 'utf8',
      env: {
        ...process.env,
        ...GIT_ENV,
        ...env,
        GITHUB_EVENT_NAME: context.github.event_name,
        GITHUB_REF_TYPE: context.github.ref_type ?? 'branch',
        GITHUB_REF_NAME: context.github.ref_name ?? 'main',
        GITHUB_SHA: context.github.sha,
        GITHUB_OUTPUT: output,
        GITHUB_STEP_SUMMARY: join(scratch, 'summary'),
      },
    })
    assert.equal(run.status, 0, `${stepName}: ${run.stderr}`)
    return Object.fromEntries(
      readFileSync(output, 'utf8')
        .split('\n')
        .filter(Boolean)
        .map((line) => {
          const at = line.indexOf('=')
          return [line.slice(0, at), line.slice(at + 1)]
        }),
    )
  } finally {
    rmSync(scratch, { recursive: true, force: true })
  }
}

/** Runs both scope steps on a pull_request checkout of `prChanges`. */
function scopePullRequest(prChanges, options) {
  const dir = mkdtempSync(join(tmpdir(), 'ci-tiers-repo-'))
  try {
    const checkout = pullRequestCheckout(dir, prChanges, options)
    // pull_request.base.sha is the stale base, as it was on PR 1174.
    const context = {
      github: {
        event_name: 'pull_request',
        sha: checkout.sha,
        event: { pull_request: { base: { sha: checkout.base } } },
      },
    }
    return {
      ...checkout,
      gate: runStep(GATE, 'scope', 'Resolve validation scope', dir, context),
      preview: runStep(
        BUILD,
        'build-and-deploy',
        'Resolve preview scope',
        dir,
        context,
      ),
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

test('a pull request is scoped by its own changes, not by what main gained since it branched', () => {
  const { main, gate, preview } = scopePullRequest({
    'docs/guide.md': 'a guide\n',
  })
  assert.equal(
    gate.diff_base,
    main,
    'PR Gate must diff from the first parent of the test merge',
  )
  assert.deepEqual(
    [
      gate.root,
      gate.beside,
      gate.db,
      gate.jam,
      gate.party,
      gate.games,
      gate.mercurypitch,
    ],
    ['false', 'false', 'false', 'false', 'false', 'false', 'false'],
    "a docs-only pull request was scoped by main's own commits",
  )
  assert.equal(gate.install, 'false')
  assert.equal(
    preview.deploy,
    'false',
    'build.yml deployed a preview for a docs-only pull request',
  )
})

test("a pull request's own changes still set its scope", () => {
  const { main, gate, preview } = scopePullRequest({
    'src/feature.ts': 'export const mine = 1\n',
  })
  assert.equal(gate.diff_base, main)
  assert.deepEqual(
    [gate.root, gate.db, gate.mercurypitch, gate.beside],
    ['true', 'true', 'true', 'false'],
  )
  assert.equal(preview.deploy, 'true')
})

// The Beside Cue browser jobs and the native app's walk install their browser
// the same way, so a change to the install alone must run them too, not only
// MercuryPitch's.
for (const path of [
  '.github/actions/install-browser/action.yml',
  'scripts/install-ci-browser.mjs',
]) {
  test(`a change to the browser install scopes every browser job: ${path}`, () => {
    const { gate } = scopePullRequest({ [path]: 'changed\n' })
    assert.deepEqual(
      [gate.root, gate.beside, gate.mercurypitch],
      ['true', 'true', 'true'],
    )
  })
}

/** What a mobile workflow passes to the shared one, and its defaults. */
function inputsOf(path, github, asked = {}) {
  const declared = readYaml(CAPACITOR).on.workflow_call.inputs
  const given = readYaml(path).jobs.build.with
  return Object.fromEntries(
    ['run-ios-testflight', 'run-ios-adhoc'].map((name) => {
      const value = given[name] ?? declared[name].default
      return [
        name,
        typeof value === 'string'
          ? evaluate(value, { github, inputs: asked })
          : value,
      ]
    }),
  )
}

/** The shared workflow's jobs that a mobile workflow's run starts on a Mac. */
function macJobs(path, event, { tag = false, asked, ios = 'true' } = {}) {
  const github = { event_name: event, ref_type: tag ? 'tag' : 'branch' }
  const context = {
    github,
    inputs: inputsOf(path, github, asked),
    needs: { changes: { outputs: { app: 'true', ios } } },
  }
  return Object.entries(readYaml(CAPACITOR).jobs)
    .filter(([, job]) => job['runs-on'] === '${{ inputs.ios-runner }}')
    .filter(([, job]) => runsOn(job, context))
    .map(([id]) => id)
}

test('a Mercury Pitch release tag asks for one Mac, the one that uploads', () => {
  assert.deepEqual(macJobs(MERCURYPITCH, 'push', { tag: true }), [
    'ios-testflight',
  ])
})

test('a push to main asks for a Mac only when what Xcode builds has changed', () => {
  assert.deepEqual(macJobs(MERCURYPITCH, 'push', { ios: 'false' }), [])
  assert.deepEqual(macJobs(MERCURYPITCH, 'push'), ['ios-testflight'])
})

test('a dispatch asks for the iPad check, and a store binary always has it', () => {
  const dispatch = (asked) =>
    macJobs(MERCURYPITCH, 'workflow_dispatch', {
      tag: asked['api-target'] === 'production',
      asked,
    })
  const { inputs } = triggersOf(MERCURYPITCH).workflow_dispatch
  assert.equal(inputs['ipad-check'].type, 'boolean')
  assert.equal(inputs['ipad-check'].default, false)

  assert.deepEqual(dispatch({ 'api-target': 'dev', 'ipad-check': false }), [
    'ios-testflight',
  ])
  const both = ['ios-testflight', 'ios']
  assert.deepEqual(dispatch({ 'api-target': 'dev', 'ipad-check': true }), both)
  assert.deepEqual(
    dispatch({ 'api-target': 'production', 'ipad-check': false }),
    both,
  )
})

test("Beside Cue's runs ask for the Macs they always did", () => {
  assert.deepEqual(macJobs(BESIDE_CUE, 'push'), ['ios-testflight'])
  for (const [event, tag] of [
    ['push', true],
    ['workflow_dispatch', false],
  ])
    assert.deepEqual(macJobs(BESIDE_CUE, event, { tag }), [
      'ios-testflight',
      'ios',
    ])
})

/**
 * What the shared workflow decides to build for a push of `files`, or for the
 * event that `github` makes of it: the outputs its other jobs read.
 */
function buildsFor(path, files, github = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'ci-tiers-repo-'))
  try {
    git(dir, 'init', '-q', '-b', 'main')
    const before = commit(dir, BASE_FILES, 'base')
    const changes = files.map((file) => [file, 'changed\n'])
    const sha = commit(dir, Object.fromEntries(changes), 'pushed')
    const outputs = runStep(
      CAPACITOR,
      'changes',
      'Decide whether the app changed',
      dir,
      {
        github: {
          event_name: 'push',
          ref_type: 'branch',
          sha,
          event: { before },
          ...github,
        },
        inputs: {
          'ios-changed-paths-regex': '',
          ...readYaml(path).jobs.build.with,
        },
      },
    )
    return Object.fromEntries(
      Object.entries(readYaml(CAPACITOR).jobs.changes.outputs).map(
        ([name, value]) => [
          name,
          evaluate(value, { steps: { filter: { outputs } } }),
        ],
      ),
    )
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const NOTHING = { app: 'false', ios: 'false' }
const ANDROID_ALONE = { app: 'true', ios: 'false' }
const BOTH = { app: 'true', ios: 'true' }

test('a push to main builds Android for a change of the app, and iOS too for one of the iPhone project', () => {
  const swift = 'apps/mercurypitch/ios/App/App/AppDelegate.swift'
  for (const [files, builds] of [
    [['docs/guide.md'], NOTHING],
    [['src/app.ts'], ANDROID_ALONE],
    [['apps/mercurypitch/src/shell/Shell.tsx'], ANDROID_ALONE],
    [['apps/mercurypitch/android/app/build.gradle'], ANDROID_ALONE],
    [[swift], BOTH],
    [['docs/guide.md', 'src/app.ts', swift], BOTH],
    [['apps/mercurypitch/package.json'], BOTH],
    [['pnpm-lock.yaml'], BOTH],
  ])
    assert.deepEqual(buildsFor(MERCURYPITCH, files), builds, files.join())
})

test('a tag, a dispatch and a push without a known start build both', () => {
  for (const github of [
    { ref_type: 'tag', ref_name: 'mp-v1.2.3' },
    { event_name: 'workflow_dispatch' },
    { event: { before: '0'.repeat(40) } },
    { event: { before: 'c0ffee'.padEnd(40, '0') } },
  ])
    assert.deepEqual(
      buildsFor(MERCURYPITCH, ['docs/guide.md'], github),
      BOTH,
      JSON.stringify(github),
    )
})

test('without a rule of its own for iOS, an app is built for both or for none', () => {
  assert.equal(
    readYaml(BESIDE_CUE).jobs.build.with['ios-changed-paths-regex'],
    undefined,
  )
  assert.deepEqual(buildsFor(BESIDE_CUE, ['docs/guide.md']), NOTHING)
  assert.deepEqual(buildsFor(BESIDE_CUE, ['apps/beside-cue/src/a.ts']), BOTH)
})

test('all that Xcode builds of Mercury Pitch is archived when it changes on main', () => {
  const given = readYaml(MERCURYPITCH).jobs.build.with
  const app = new RegExp(given['changed-paths-regex'])
  const ios = new RegExp(given['ios-changed-paths-regex'])

  // The project, and the Swift packages of this repository it takes in.
  const project = 'apps/mercurypitch/ios/App'
  const packages = [
    ...readFileSync(
      join(ROOT, project, 'App.xcodeproj/project.pbxproj'),
      'utf8',
    ).matchAll(/relativePath = "?([^";]+)"?;/gu),
  ].map(([, path]) => posix.join(project, path))
  assert.ok(packages.includes('packages/ios-audio-session'), packages.join())
  for (const folder of ['apps/mercurypitch/ios', ...packages])
    assert.match(`${folder}/Sources/New.swift`, ios)

  // Only a push that builds the app gets as far as the iOS rule.
  const files = git(ROOT, 'ls-files').split('\n')
  const archived = files.filter((file) => ios.test(file))
  assert.ok(archived.length > 30, `only ${archived.length} files`)
  assert.deepEqual(
    archived.filter((file) => !app.test(file)),
    [],
  )
})

// Node takes at most about 2 GB for itself on a machine with less than 15 GB
// of memory and about 4 GB on a larger one, and GitHub's Macs have 7. The
// phone app's test build (contents: all) needs about 2 GB: on 1 Jan 2027 the
// Mac died twice while it wrote the chunks, and Linux built the same commit.
// GITHUB_ENV refuses NODE_OPTIONS, so it stands in each step's own env.
test('the shared workflow gives Node as much memory on a Mac as it has on Linux', () => {
  const builds = Object.entries(readYaml(CAPACITOR).jobs)
    .filter(([, job]) => job['runs-on'] === '${{ inputs.ios-runner }}')
    .flatMap(([id, { steps }]) =>
      steps
        .filter((step) => /\bvite build\b|\s--build\b/u.test(step.run ?? ''))
        .map((step) => [id, step.name, step.env?.NODE_OPTIONS]),
    )
  const room = '--max-old-space-size=4096'
  assert.deepEqual(builds, [
    ['ios-testflight', 'Build web assets', room],
    ['ios', 'Build web assets for the simulator', room],
    ['ios', 'Rebuild web assets for release', room],
  ])
})

test('each app keeps a Gradle cache of its own, under a new key when its libraries change', () => {
  const { with: java } = readYaml(CAPACITOR).jobs.android.steps.find((step) =>
    step.uses?.startsWith('actions/setup-java@'),
  )
  assert.equal(java.cache, 'gradle')
  const files = git(ROOT, 'ls-files').split('\n')
  for (const path of [MERCURYPITCH, BESIDE_CUE]) {
    const app = readYaml(path).jobs.build.with['app-dir']
    const globs = java['cache-dependency-path']
      .replaceAll('${{ inputs.app-dir }}', app)
      .trim()
      .split('\n')
    assert.deepEqual(
      files.filter((file) => globs.some((g) => posix.matchesGlob(file, g))),
      files.filter(
        (file) =>
          file.startsWith(`${app}/android/`) &&
          /(\.gradle|\/gradle-wrapper\.properties)$/u.test(file),
      ),
    )

    // A plugin's new version is a new path in one of them.
    const plugins = [
      ...readFileSync(
        join(ROOT, app, 'android/capacitor.settings.gradle'),
        'utf8',
      ).matchAll(/new File\('([^']+)'\)/gu),
    ].map(([, dir]) => dir)
    assert.ok(plugins.length > 4, plugins.join())
    for (const dir of plugins)
      assert.match(dir, /\/\.pnpm\/[^/]+@\d+\.\d+\.\d+[^/]*\//u)
  }
})

test("a tag's or a branch's run that failed is looked at again, and main's is not", () => {
  const { on, permissions, jobs } = readYaml(ASK_AGAIN)
  assert.deepEqual(Object.keys(on), ['workflow_run'])
  assert.deepEqual(on.workflow_run, {
    workflows: [readYaml(MERCURYPITCH).name],
    types: ['completed'],
  })

  const asks = (conclusion, head_branch) =>
    runsOn(jobs.ask, {
      github: { event: { workflow_run: { conclusion, head_branch } } },
    })
  assert.equal(asks('failure', 'mp-v0.8.65'), true)
  assert.equal(asks('failure', 'feat/on-a-phone'), true)
  assert.equal(asks('failure', 'main'), false)
  assert.equal(asks('success', 'mp-v0.8.65'), false)
  assert.equal(asks('cancelled', 'mp-v0.8.65'), false)

  // It may start runs, so it does nothing else, and runs main's own script:
  // never one from the tag or the branch whose build failed.
  assert.deepEqual(permissions, {})
  assert.deepEqual(jobs.ask.permissions, { contents: 'read', actions: 'write' })
  assert.equal(jobs.ask['runs-on'], 'ubuntu-latest')
  const [checkout, script, ...rest] = jobs.ask.steps
  assert.deepEqual(rest, [])
  assert.equal(checkout.with.ref, undefined)
  assert.equal(checkout.with['persist-credentials'], false)
  assert.ok(existsSync(join(ROOT, checkout.with['sparse-checkout'])))
  assert.ok(script.with.script.includes(checkout.with['sparse-checkout']))
})

// deploy-party.yml puts the party on the dev site when one of these changes on
// main, and runs no tests itself.
test('everything that deploys the karaoke party runs its tests first', () => {
  const { paths } = readYaml('.github/workflows/deploy-party.yml').on.push
  assert.ok(paths.length > 0)
  const changes = Object.fromEntries(
    paths.map((path) => [path.replace('**', 'some-file.ts'), 'changed\n']),
  )
  for (const [path, content] of Object.entries(changes)) {
    const { gate } = scopePullRequest({ [path]: content })
    assert.equal(gate.party, 'true', `${path} deploys the party untested`)
  }
})

// deploy-games.yml puts party games on the dev site when one of these changes
// on main, and runs no tests itself.
test('everything that deploys party games runs its tests first', () => {
  const { paths } = readYaml('.github/workflows/deploy-games.yml').on.push
  assert.ok(paths.length > 0)
  const changes = Object.fromEntries(
    paths.map((path) => [path.replace('**', 'some-file.ts'), 'changed\n']),
  )
  for (const [path, content] of Object.entries(changes)) {
    const { gate } = scopePullRequest({ [path]: content })
    assert.equal(gate.games, 'true', `${path} deploys party games untested`)
  }
})

test('a checkout that is not a test merge is scoped as everything', () => {
  const { gate, preview } = scopePullRequest(
    { 'docs/guide.md': 'a guide\n' },
    { merged: false },
  )
  assert.equal(gate.diff_base, '')
  assert.deepEqual(
    [
      gate.root,
      gate.beside,
      gate.db,
      gate.jam,
      gate.party,
      gate.games,
      gate.mercurypitch,
    ],
    ['true', 'true', 'true', 'true', 'true', 'true', 'true'],
  )
  assert.equal(preview.deploy, 'true')
})

test('a push to main is still scoped from the commit before the push', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ci-tiers-repo-'))
  try {
    git(dir, 'init', '-q', '-b', 'main')
    const before = commit(dir, BASE_FILES, 'base')
    // Two commits in one push: the first parent of the tip alone would see
    // only the second.
    commit(
      dir,
      { 'apps/beside-cue/src/app.ts': 'export const pushed = 1\n' },
      'one',
    )
    const sha = commit(dir, { 'docs/guide.md': 'a guide\n' }, 'two')
    const gate = runStep(GATE, 'scope', 'Resolve validation scope', dir, {
      github: { event_name: 'push', sha, event: { before } },
    })
    assert.equal(gate.diff_base, before)
    assert.equal(gate.beside, 'true')
    assert.equal(gate.root, 'false')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

function findStep(path, jobId, stepName) {
  const step = readYaml(path).jobs[jobId].steps.find(
    (candidate) => candidate.name === stepName,
  )
  assert.ok(step, `${path} has no step "${stepName}" in ${jobId}`)
  return step
}

/** With `newer`, a commit that changes this file is on main already. */
function runDevFreshnessGuard(path, jobId, newer) {
  const root = mkdtempSync(join(tmpdir(), 'ci-dev-freshness-'))
  try {
    const origin = join(root, 'origin.git')
    const work = join(root, 'work')
    mkdirSync(origin)
    git(origin, 'init', '--bare', '-q', '-b', 'main')
    git(root, 'clone', '-q', origin, work)
    const first = commit(work, BASE_FILES, 'first on main')
    git(work, 'push', '-q', 'origin', 'main')
    if (newer !== undefined) {
      commit(work, { [newer]: 'newer main\n' }, 'second on main')
      git(work, 'push', '-q', 'origin', 'main')
      git(work, 'checkout', '-q', '--detach', first)
    }
    const sha = git(work, 'rev-parse', 'HEAD')
    return runStep(path, jobId, 'Guard against stale dev deploy', work, {
      github: { event_name: 'push', ref: 'refs/heads/main', sha },
    })
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

test('dev deploy freshness guard skips stale main pushes across app, DB, and Jam workflows', () => {
  for (const [path, jobId, file] of [
    [BUILD, 'build-and-deploy', 'README.md'],
    [DEPLOY_DB, 'deploy-db-worker', 'workers/db-worker/src/index.ts'],
    [DEPLOY_DB, 'deploy-db-worker', 'src/lib/app-version.ts'],
    [DEPLOY_JAM, 'deploy-jam-worker', 'workers/jam-worker/src/index.ts'],
  ]) {
    assert.equal(
      runDevFreshnessGuard(path, jobId).deploy,
      'true',
      `${path} skipped an up-to-date push to main`,
    )
    assert.equal(
      runDevFreshnessGuard(path, jobId, file).deploy,
      'false',
      `${path} allowed a stale push to overwrite dev`,
    )
  }
})

test('a Worker reaches dev although main has moved on without touching it', () => {
  for (const [path, jobId] of [
    [DEPLOY_DB, 'deploy-db-worker'],
    [DEPLOY_JAM, 'deploy-jam-worker'],
  ]) {
    assert.equal(
      runDevFreshnessGuard(path, jobId, 'README.md').deploy,
      'true',
      `${path} left it to a push that starts no deploy`,
    )
    const { env } = findStep(path, jobId, 'Guard against stale dev deploy')
    assert.deepEqual(
      env.WATCHED.trim().split('\n'),
      readYaml(path).on.push.paths,
    )
  }
})

/** How often a deploy asked after the DB worker, when GitHub answers this. */
function timesAsked({ run }, answers) {
  const dir = mkdtempSync(join(tmpdir(), 'ci-db-first-'))
  try {
    const tool = (name, script) =>
      writeFileSync(join(dir, name), `#!/bin/bash\n${script}\n`, {
        mode: 0o755,
      })
    writeFileSync(join(dir, 'answers'), answers.join('\n'))
    writeFileSync(join(dir, 'asked'), '')
    tool('sleep', 'exit 0')
    tool(
      'gh',
      `echo "$*" >> '${dir}/asked'
      answer="$(sed -n "$(wc -l < '${dir}/asked')p" '${dir}/answers')"
      if [[ "$answer" == failure ]]; then exit 1; fi
      echo "$answer"`,
    )
    const { status, stderr } = spawnSync(
      'bash',
      ['--noprofile', '--norc', '-eo', 'pipefail', '-c', run],
      {
        encoding: 'utf8',
        env: {
          ...process.env,
          PATH: `${dir}:${process.env.PATH}`,
          GITHUB_REPOSITORY: 'owner/repo',
          GITHUB_SHA: 'this-merge',
        },
      },
    )
    assert.equal(status, 0, stderr)
    const asked = readFileSync(join(dir, 'asked'), 'utf8').trim().split('\n')
    for (const line of asked)
      assert.match(line, /--workflow deploy-db\.yml --commit this-merge /)
    return asked.length
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

test('party games and the karaoke party let the DB worker of the same merge go first', () => {
  // Both bind its PartyAnalytics entrypoint, which has to be there before them.
  for (const [path, jobId] of [
    [DEPLOY_GAMES, 'deploy-games-worker'],
    [DEPLOY_PARTY, 'deploy-party-worker'],
  ]) {
    const step = findStep(path, jobId, "Let this merge's DB worker go first")
    const order = readYaml(path).jobs[jobId].steps.map(({ name }) => name)
    assert.ok(order.indexOf(step.name) < order.indexOf('Deploy worker'), path)
    const onPush = (DEPLOY_ENV) =>
      runsOn(step, { github: { event_name: 'push' }, env: { DEPLOY_ENV } })
    assert.equal(onPush('dev'), true)
    // A release pushes its tag, and brings the DB worker by itself.
    assert.equal(onPush('prod'), false)

    assert.equal(timesAsked(step, ['queued', 'in_progress', 'completed']), 3)
    assert.equal(timesAsked(step, ['none']), 1)
    assert.equal(timesAsked(step, ['failure']), 1)
    assert.equal(timesAsked(step, Array(100).fill('in_progress')), 60)

    // GitHub starts no release whose called workflow may do more than it may.
    const { permissions } = readYaml(BUILD)
    for (const [scope, level] of Object.entries(readYaml(path).permissions))
      assert.equal(permissions[scope], level, `${path} asks for ${scope}`)
  }
})

test('stale dev deploy guard gates only dev push deploys and leaves prod and manual dispatch untouched', () => {
  const buildGuard = findStep(
    BUILD,
    'build-and-deploy',
    'Guard against stale dev deploy',
  )
  const buildDevDeploy = findStep(
    BUILD,
    'build-and-deploy',
    'Deploy to Dev Environment',
  )
  const buildManualDeploy = findStep(BUILD, 'build-and-deploy', 'Manual Deploy')

  assert.equal(
    runsOn(buildGuard, {
      github: { event_name: 'push', ref: 'refs/heads/main' },
    }),
    true,
  )
  assert.equal(
    runsOn(buildGuard, {
      github: { event_name: 'workflow_dispatch', ref: 'refs/heads/main' },
    }),
    false,
  )
  assert.equal(
    runsOn(buildDevDeploy, {
      github: { event_name: 'push', ref: 'refs/heads/main' },
      steps: { 'dev-freshness': { outputs: { deploy: 'true' } } },
    }),
    true,
  )
  assert.equal(
    runsOn(buildDevDeploy, {
      github: { event_name: 'push', ref: 'refs/heads/main' },
      steps: { 'dev-freshness': { outputs: { deploy: 'false' } } },
    }),
    false,
  )
  assert.equal(
    runsOn(buildManualDeploy, {
      github: { event_name: 'workflow_dispatch', ref: 'refs/heads/main' },
      steps: {},
    }),
    true,
  )

  const dbGuard = findStep(
    DEPLOY_DB,
    'deploy-db-worker',
    'Guard against stale dev deploy',
  )
  assert.equal(
    runsOn(dbGuard, {
      github: { event_name: 'push', ref: 'refs/heads/main' },
      env: { DEPLOY_ENV: 'dev' },
    }),
    true,
  )
  assert.equal(
    runsOn(dbGuard, {
      github: { event_name: 'push', ref: 'refs/tags/v0.9.35' },
      env: { DEPLOY_ENV: 'prod' },
    }),
    false,
  )
  assert.equal(
    runsOn(dbGuard, {
      github: { event_name: 'workflow_dispatch', ref: 'refs/heads/main' },
      env: { DEPLOY_ENV: 'dev' },
    }),
    false,
  )

  const dbMutatingSteps = [
    "Reconcile schema with the migrations' assumed shape",
    'Apply D1 migrations',
    'Deploy worker',
  ].map((name) => findStep(DEPLOY_DB, 'deploy-db-worker', name))
  const dbTurnstileCheck = findStep(
    DEPLOY_DB,
    'deploy-db-worker',
    'Verify dev Turnstile credential isolation',
  )

  for (const step of [...dbMutatingSteps, dbTurnstileCheck]) {
    assert.equal(
      runsOn(step, {
        env: { DEPLOY_ENV: 'dev' },
        steps: { 'dev-freshness': { outputs: { deploy: 'false' } } },
      }),
      false,
      `${step.name} still ran on a stale dev push`,
    )
    assert.equal(
      runsOn(step, {
        env: { DEPLOY_ENV: 'dev' },
        steps: { 'dev-freshness': { outputs: { deploy: 'true' } } },
      }),
      true,
      `${step.name} did not run on an up-to-date dev push`,
    )
    assert.equal(
      runsOn(step, {
        env: { DEPLOY_ENV: 'dev' },
        steps: {},
      }),
      true,
      `${step.name} did not run on a manual dev dispatch`,
    )
  }
  for (const step of dbMutatingSteps) {
    assert.equal(
      runsOn(step, {
        env: { DEPLOY_ENV: 'prod' },
        steps: {},
      }),
      true,
      `${step.name} was blocked on prod`,
    )
  }

  const jamGuard = findStep(
    DEPLOY_JAM,
    'deploy-jam-worker',
    'Guard against stale dev deploy',
  )
  const jamDeploy = findStep(DEPLOY_JAM, 'deploy-jam-worker', 'Deploy worker')
  assert.equal(
    runsOn(jamGuard, {
      github: { event_name: 'push', ref: 'refs/heads/main' },
      env: { DEPLOY_ENV: 'dev' },
    }),
    true,
  )
  assert.equal(
    runsOn(jamGuard, {
      github: { event_name: 'push', ref: 'refs/tags/v0.9.35' },
      env: { DEPLOY_ENV: 'prod' },
    }),
    false,
  )
  assert.equal(
    runsOn(jamDeploy, {
      env: { DEPLOY_ENV: 'dev' },
      steps: { 'dev-freshness': { outputs: { deploy: 'false' } } },
    }),
    false,
  )
  assert.equal(
    runsOn(jamDeploy, {
      env: { DEPLOY_ENV: 'dev' },
      steps: { 'dev-freshness': { outputs: { deploy: 'true' } } },
    }),
    true,
  )
  assert.equal(
    runsOn(jamDeploy, {
      env: { DEPLOY_ENV: 'prod' },
      steps: {},
    }),
    true,
  )
})
