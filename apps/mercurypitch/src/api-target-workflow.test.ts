// ============================================================
// Production reaches only the store binary
// ============================================================
//
// A production dispatch exported MERCURYPITCH_API_TARGET=production to every
// job of the run, so the sideloadable debug APK, the simulator app and the
// ad-hoc IPA were compiled against the production worker too, and
// assert-bundle agreed with them because it reads the same switch. The rule:
// every build is dev, the store binaries take the dispatch's pick on top, and
// a production dispatch that is not on a tag fails before it builds.
//
// Read off the workflow text: nothing runs these jobs locally. Where a step's
// own shell decides something, that shell is run here, with `node` stubbed.

import { spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { afterAll, describe, expect, it } from 'vitest'
// @ts-expect-error -- a plain .mjs module with no types, shared with the Vite
// config and with scripts/assert-bundle.mjs.
import { resolveContents, SWITCHES } from '../store-contents.mjs'

const WORKFLOWS = fileURLToPath(
  new URL('../../../.github/workflows/', import.meta.url),
)
const CALLER = readFileSync(`${WORKFLOWS}mercurypitch-mobile.yml`, 'utf8')
const REUSABLE = readFileSync(`${WORKFLOWS}capacitor-app.yml`, 'utf8')

/**
 * A `key: |` block's lines, by its key, at the indentation it is written.
 * A blank line inside the block is part of it, as YAML reads it: a script
 * that stopped at its first one would run as a script that does nothing.
 */
function block(text: string, key: string): string {
  const match = new RegExp(
    `\\n( *)${key}: \\|\\n((?:\\1  .*\\n|[ \\t]*\\n)+)`,
    'u',
  ).exec(text)
  if (match === null) throw new Error(`no ${key} block`)
  return match[2]
}

/** One job of the reusable workflow, by its id. */
function job(id: string): string {
  const jobs = REUSABLE.slice(REUSABLE.indexOf('\njobs:\n'))
  const start = jobs.indexOf(`\n  ${id}:\n`)
  if (start < 0) throw new Error(`no job ${id}`)
  const rest = jobs.slice(start + 1)
  const next = rest.slice(1).search(/\n {2}[a-z-]+:\n/u)
  return next < 0 ? rest : rest.slice(0, next + 1)
}

/** Where a step starts in a job's text, by its name. */
function step(text: string, name: string): number {
  const at = text.indexOf(`- name: ${name}\n`)
  if (at < 0) throw new Error(`no step "${name}"`)
  return at
}

/** A step's own text, by its name: up to the next step. */
function stepText(text: string, name: string): string {
  const start = step(text, name)
  const next = text.indexOf('\n      - name: ', start + 1)
  return text.slice(start, next < 0 ? undefined : next)
}

const STORE_EXPORT = "Export the caller's store build environment"
const WEB_EXPORT = "Export the caller's build environment"

/** What started a run: its inputs, empty outside a dispatch, and its ref. */
interface Run {
  inputs?: Record<string, string>
  event_name: 'push' | 'workflow_dispatch'
  ref_type: 'branch' | 'tag'
}

const TAG_PUSH: Run = { event_name: 'push', ref_type: 'tag' }
const MAIN_PUSH: Run = { event_name: 'push', ref_type: 'branch' }

/** A run by hand, with the form's defaults where `inputs` names nothing. */
function dispatch(
  inputs: Record<string, string> = {},
  ref_type: Run['ref_type'] = 'branch',
): Run {
  return {
    inputs: { 'api-target': 'dev', contents: 'store', off: '', ...inputs },
    event_name: 'workflow_dispatch',
    ref_type,
  }
}

/**
 * One of the caller's own expressions, worked out for a run. GitHub's `&&`,
 * `||` and `==` mean what JavaScript's do for the strings used here, and an
 * input nobody gave is empty. A name this does not know throws, so the test
 * fails rather than guessing.
 */
function evaluate(expression: string, run: Run): string {
  const code = expression.replace(/\binputs\.([a-z-]+)/gu, "inputs['$1']")
  const value: unknown = runInNewContext(code, {
    inputs: run.inputs ?? {},
    github: { event_name: run.event_name, ref_type: run.ref_type },
    format: (text: string, ...given: string[]) =>
      text.replace(/\{(\d)\}/gu, (_, at: string) => given[Number(at)]),
  })
  return typeof value === 'string' ? value : ''
}

/** Text of the caller with every expression in it worked out for a run. */
function render(text: string, run: Run): string {
  return text.replace(/\$\{\{ (.*?) \}\}/gu, (_, expression: string) =>
    evaluate(expression, run),
  )
}

/** One of the caller's `key: |` blocks as GitHub renders it for a run. */
function renderCaller(key: string, run: Run): string {
  return render(dedent(block(CALLER, key)), run)
}

/** Where the listings the guard is given are written, for the whole file. */
const LISTINGS_DIR = mkdtempSync(join(tmpdir(), 'mp-listing-'))
afterAll(() => {
  rmSync(LISTINGS_DIR, { recursive: true, force: true })
})

/**
 * A store listing as src/lib/store-listings.ts writes it, with `appleId`
 * filled in or not, and the path of the file it was written to.
 */
function listing(appleId: string): string {
  const path = join(LISTINGS_DIR, `listing-${appleId || 'none'}.ts`)
  writeFileSync(
    path,
    `export const STORE_LISTINGS: StoreListings = {\n  appStore: { live: false, appleId: '${appleId}' },\n  googlePlay: { live: false, packageName: 'com.irchiinnuss.mercurypitch' },\n}\n`,
  )
  return path
}

/**
 * The caller's API target guard, run as its job runs it. The listing it
 * reads has the app's Apple ID unless a case hands it another.
 */
function guard(env: Record<string, string>): {
  status: number | null
  out: string
} {
  const jobText = CALLER.slice(CALLER.indexOf('\n  target-guard:\n'))
  const script = dedent(block(`${jobText}\n`, 'run'))
  const result = spawnSync('bash', ['-c', script], {
    env: {
      PATH: process.env.PATH,
      STORE_LISTINGS: listing('6740000000'),
      ...env,
    },
    encoding: 'utf8',
  })
  return { status: result.status, out: result.stdout + result.stderr }
}

describe('the caller', () => {
  /** What the web export writes to GITHUB_ENV for a run's inputs. */
  const webBuild = (run: Run): string[] =>
    runStep('android', WEB_EXPORT, 'GITHUB_ENV', {
      WEB_BUILD_ENV: renderCaller('web-build-env', run),
    })

  /** What a run's bundles carry, as the build resolves those lines. */
  const carried = (run: Run): Record<string, boolean> =>
    resolveContents(
      { target: 'dev' },
      Object.fromEntries(webBuild(run).map((line) => line.split('='))),
    ).switches as Record<string, boolean>

  /** The guard's answer for a run, given what its own `env` renders to. */
  const guarded = (run: Run): ReturnType<typeof guard> => {
    const jobText = CALLER.slice(CALLER.indexOf('\n  target-guard:\n'))
    const given = (name: string): string => {
      const line = new RegExp(`\\n {10}${name}: (.*)\\n`, 'u').exec(jobText)
      if (line === null) throw new Error(`the guard gets no ${name}`)
      return render(line[1], run)
    }
    return guard({
      API_TARGET: given('API_TARGET'),
      CONTENTS: given('CONTENTS'),
      OFF: given('OFF'),
      REF_TYPE: run.ref_type,
      REF_NAME: run.ref_type === 'tag' ? 'mp-v1.0.0' : 'main',
    })
  }

  it('builds every web bundle against dev, with the store contents when nothing asks', () => {
    // A push to main has no inputs, and a dispatch picks store by default.
    expect(webBuild(MAIN_PUSH)).toEqual(['MERCURYPITCH_API_TARGET=dev'])
    expect(webBuild(dispatch())).toEqual(['MERCURYPITCH_API_TARGET=dev'])
  })

  // On 1 Jan 2027 a tag's own build had the store's rooms and a second one,
  // started by hand, had all of them. Testers took the first for the second.
  it("gives a tag's push everything but Community, on the dev worker", () => {
    expect(webBuild(TAG_PUSH)).toEqual([
      'MERCURYPITCH_API_TARGET=dev',
      'MERCURYPITCH_CONTENTS=all',
      'MERCURYPITCH_OFF=NATIVE_COMMUNITY',
    ])
    expect(renderCaller('store-build-env', TAG_PUSH).trim()).toBe(
      'MERCURYPITCH_API_TARGET=dev',
    )
    const said = guarded(TAG_PUSH)
    expect(said.status).toBe(0)
    expect(said.out).toContain(
      "api-target dev, contents all less NATIVE_COMMUNITY, on the tag 'mp-v1.0.0'",
    )
  })

  it("leaves nothing that ships out of a tag's build", () => {
    const tag = carried(TAG_PUSH)
    const rows = SWITCHES as readonly { name: string; store: boolean }[]

    expect(tag).toMatchObject({ PIANO_GUITAR: true, PARTY_HOST: true })
    // The day Community ships, the tag has to stop turning it off.
    expect(
      rows.filter((row) => row.store && !tag[row.name]).map((row) => row.name),
    ).toEqual([])
  })

  it('still builds the store contents on a tag for a dispatch that asks', () => {
    for (const run of [
      dispatch({}, 'tag'),
      dispatch({ 'api-target': 'production' }, 'tag'),
    ]) {
      expect(webBuild(run)).toEqual(['MERCURYPITCH_API_TARGET=dev'])
      const said = guarded(run)
      expect(said.status, said.out).toBe(0)
      expect(said.out).toContain('contents store, on the tag')
    }
  })

  it('builds all the contents into every bundle of a dispatch that asks', () => {
    expect(webBuild(dispatch({ contents: 'all' }))).toEqual([
      'MERCURYPITCH_API_TARGET=dev',
      'MERCURYPITCH_CONTENTS=all',
    ])
  })

  it('offers the contents as one choice, store or all, store by default', () => {
    const contents = CALLER.slice(CALLER.indexOf('\n      contents:\n'))
    const input = contents.slice(0, contents.indexOf('\n\n'))
    expect(input).toContain('type: choice')
    expect(input).toMatch(/options:\n {10}- store\n {10}- all\n/u)
    expect(input).toContain('default: store')
  })

  it('hands the dispatch pick to the store binaries only', () => {
    expect(block(CALLER, 'store-build-env')).toContain(
      "MERCURYPITCH_API_TARGET=${{ inputs.api-target || 'dev' }}",
    )
  })

  it('fails a production dispatch that is not on a tag, before building', () => {
    expect(CALLER).toMatch(/\n {4}needs: target-guard\n/u)
    expect(
      guard({
        API_TARGET: 'production',
        CONTENTS: 'store',
        REF_TYPE: 'branch',
        REF_NAME: 'main',
      }),
    ).toMatchObject({ status: 1 })
    expect(
      guard({
        API_TARGET: 'production',
        CONTENTS: 'store',
        REF_TYPE: 'tag',
        REF_NAME: 'mp-v1.0.0',
      }),
    ).toMatchObject({ status: 0 })
  })

  it('fails a production dispatch that asks for any contents but the store, before building', () => {
    const refused = guard({
      API_TARGET: 'production',
      CONTENTS: 'all',
      REF_TYPE: 'tag',
      REF_NAME: 'mp-v1.0.0',
    })
    expect(refused.status).toBe(1)
    expect(refused.out).toContain('store-contents.mjs')
    // On the dev worker, all is the dispatch's to ask for.
    expect(
      guard({
        API_TARGET: 'dev',
        CONTENTS: 'all',
        REF_TYPE: 'branch',
        REF_NAME: 'main',
      }),
    ).toMatchObject({ status: 0 })
  })

  it('hands the guard the contents a run asks for, store when it asks nothing', () => {
    expect(guarded(MAIN_PUSH).out).toContain('contents store, on the branch')
    expect(guarded(dispatch()).out).toContain('contents store, on the branch')
    expect(guarded(dispatch({ contents: 'all' })).out).toContain(
      'contents all, on the branch',
    )
    expect(
      guarded(dispatch({ 'api-target': 'production', contents: 'all' }, 'tag'))
        .status,
    ).toBe(1)
  })

  // Cloud's fallback is the store contents less KARAOKE_IMPORT; a tester's
  // phone gets it from a dispatch before the table has it.
  it('turns off the rows a dispatch names, in every bundle, and none when it names none', () => {
    expect(webBuild(dispatch({ off: '' }))).toEqual([
      'MERCURYPITCH_API_TARGET=dev',
    ])
    expect(webBuild(dispatch({ off: 'KARAOKE_IMPORT' }))).toEqual([
      'MERCURYPITCH_API_TARGET=dev',
      'MERCURYPITCH_OFF=KARAOKE_IMPORT',
    ])
  })

  it('takes the rows to turn off as text, none by default', () => {
    const off = CALLER.slice(CALLER.indexOf("\n      'off':\n"))
    const input = off.slice(0, off.indexOf('\n\n'))
    expect(input).toContain('type: string')
    expect(input).toContain("default: ''")
  })

  it('fails a production dispatch that turns a row off, before building', () => {
    const refused = guard({
      API_TARGET: 'production',
      CONTENTS: 'store',
      OFF: 'KARAOKE_IMPORT',
      REF_TYPE: 'tag',
      REF_NAME: 'mp-v1.0.0',
    })
    expect(refused.status).toBe(1)
    expect(refused.out).toContain('KARAOKE_IMPORT')
    expect(refused.out).toContain('store-contents.mjs')
    // On the dev worker, it is the dispatch's to ask for, and named.
    const dev = guard({
      API_TARGET: 'dev',
      CONTENTS: 'store',
      OFF: 'KARAOKE_IMPORT',
      REF_TYPE: 'branch',
      REF_NAME: 'main',
    })
    expect(dev.status).toBe(0)
    expect(dev.out).toContain('contents store less KARAOKE_IMPORT')
  })

  it('hands the guard the rows a run turns off, none when it names none', () => {
    expect(guarded(dispatch()).out).not.toContain(' less ')
    expect(guarded(dispatch({ off: 'KARAOKE_IMPORT' })).out).toContain(
      'contents store less KARAOKE_IMPORT,',
    )
    expect(
      guarded(
        dispatch({ 'api-target': 'production', off: 'KARAOKE_IMPORT' }, 'tag'),
      ).status,
    ).toBe(1)
  })

  // The build writes off into every build's environment line by line
  // (capacitor-app.yml), so a second line in it would set a variable of its
  // own, the API target among them, past the checks above.
  it('fails a dispatch whose off is anything but rows of the table, before building', () => {
    const dispatch = (off: string) =>
      guard({
        API_TARGET: 'dev',
        CONTENTS: 'store',
        OFF: off,
        REF_TYPE: 'branch',
        REF_NAME: 'main',
      })
    for (const off of [
      '\nMERCURYPITCH_API_TARGET=production',
      'KARAOKE_IMPORT\nMERCURYPITCH_API_TARGET=production',
      'karaoke_import',
      'KARAOKE_IMPORT,',
      ',KARAOKE_IMPORT',
      'KARAOKE_IMPORT;PREMIUM_EXERCISES',
      'KARAOKE IMPORT',
      '$(id)',
    ]) {
      const refused = dispatch(off)
      expect(refused.status, JSON.stringify(off)).toBe(1)
      expect(refused.out).toContain('store-contents.mjs')
      // What was typed is not echoed into the log.
      expect(refused.out).not.toContain('MERCURYPITCH_API_TARGET')
    }
    for (const off of [
      'KARAOKE_IMPORT',
      'KARAOKE_IMPORT,PREMIUM_EXERCISES',
      'KARAOKE_IMPORT, PREMIUM_EXERCISES',
    ]) {
      expect(dispatch(off).status, off).toBe(0)
    }
  })
})

describe("the App Store link of a store binary's update screen", () => {
  // The update screen opens the App Store at the app's Apple ID, which the
  // listing does not have yet (src/lib/store-listings.ts). Without it the
  // iOS screen can only say where to update: a store binary is not built
  // that way. The PR gate builds store-shaped binaries that ship nowhere,
  // and none of them runs this guard.
  const production = (env: Record<string, string>) =>
    guard({
      API_TARGET: 'production',
      CONTENTS: 'store',
      REF_TYPE: 'tag',
      REF_NAME: 'mp-v1.0.0',
      ...env,
    })

  it('fails a production dispatch while the listing has no Apple ID, and names the field to fill', () => {
    const refused = production({ STORE_LISTINGS: listing('') })

    expect(refused.status).toBe(1)
    expect(refused.out).toContain('appStore.appleId')
    expect(refused.out).toContain('src/lib/store-listings.ts')
    expect(refused.out).toContain('App Store Connect')
  })

  it('fails a production dispatch whose listing it cannot read', () => {
    const refused = production({
      STORE_LISTINGS: join(LISTINGS_DIR, 'missing.ts'),
    })

    expect(refused.status).toBe(1)
    expect(refused.out).toContain('appStore.appleId')
  })

  it('lets a production dispatch on a tag through once the Apple ID is filled in', () => {
    expect(production({ STORE_LISTINGS: listing('6740000000') })).toMatchObject(
      { status: 0 },
    )
  })

  it('never asks a dev build for it', () => {
    expect(
      guard({
        API_TARGET: 'dev',
        CONTENTS: 'store',
        REF_TYPE: 'tag',
        REF_NAME: 'mp-v1.0.0',
        STORE_LISTINGS: listing(''),
      }),
    ).toMatchObject({ status: 0 })
  })

  it('reads the listing the run checked out, before the guard runs', () => {
    const jobText = CALLER.slice(CALLER.indexOf('\n  target-guard:\n'))
    const end = jobText.indexOf('\n  build:\n')
    const guardJob = jobText.slice(0, end)
    const checkout = guardJob.indexOf('uses: actions/checkout@')

    expect(checkout).toBeGreaterThan(-1)
    expect(checkout).toBeLessThan(
      guardJob.indexOf('- name: Production only on a tag'),
    )
    expect(guardJob).toMatch(/sparse-checkout: src\/lib\/store-listings\.ts\n/u)
    expect(guardJob).toContain('STORE_LISTINGS: src/lib/store-listings.ts')
  })

  it('reads the field as the listing writes it today', () => {
    const real = readFileSync(
      new URL('../../../src/lib/store-listings.ts', import.meta.url),
      'utf8',
    )

    expect(real).toMatch(
      /appStore: \{ live: (?:true|false), appleId: '\d*' \}/u,
    )
  })
})

describe('the reusable workflow', () => {
  it('Android: the debug APK is built, checked and uploaded before the store switches', () => {
    const android = job('android')
    const exported = step(android, STORE_EXPORT)
    expect(exported).toBeGreaterThan(
      step(android, 'Build web assets for the debug APK'),
    )
    expect(exported).toBeGreaterThan(step(android, 'Verify the debug bundle'))
    expect(exported).toBeGreaterThan(step(android, 'Upload debug APK'))
    expect(exported).toBeLessThan(
      step(android, 'Rebuild web assets for release'),
    )
    expect(exported).toBeLessThan(step(android, 'Verify the release bundle'))
  })

  it('the App Store archive takes the store switches before its build', () => {
    const release = job('ios-testflight')
    expect(step(release, STORE_EXPORT)).toBeLessThan(
      step(release, 'Build web assets'),
    )
  })

  it('the simulator app and the ad-hoc IPA never see them', () => {
    expect(job('ios')).not.toContain('store-build-env')
    expect(job('ios')).not.toContain('STORE_BUILD_ENV')
  })
})

describe('every iOS web build is checked, as the Android ones are', () => {
  // PR 859 final review, NB1. The Android job runs the caller's
  // verify-assets (assert-bundle, for Mercury Pitch) after each web build;
  // the iOS jobs built the TestFlight, simulator and release bundles and
  // checked none of them. A bundle that fetched the runtime from a CDN, or
  // carried the wrong worker, went to a phone unasserted.
  const checked = (text: string, name: string, when: string): void => {
    const verify = stepText(text, name)
    expect(verify).toContain(`if: ${when}`)
    expect(verify).toContain('STAGE: dist')
    expect(verify).toContain('export DIST_DIR="$APP_DIR/dist"')
    expect(verify).toContain('bash -euo pipefail -c "$VERIFY_ASSETS"')
  }

  it('the TestFlight archive checks the bundle it is about to archive', () => {
    const release = job('ios-testflight')
    expect(release).toContain('VERIFY_ASSETS: ${{ inputs.verify-assets }}')
    const verify = step(release, 'Verify the TestFlight bundle')
    expect(verify).toBeGreaterThan(step(release, 'Build web assets'))
    expect(verify).toBeLessThan(
      step(release, 'Archive, and upload from main and tags'),
    )
    checked(
      release,
      'Verify the TestFlight bundle',
      "env.HAS_ASC == 'true' && inputs.verify-assets != ''",
    )
  })

  it('the simulator app and the release IPA check theirs, each after its build', () => {
    const ios = job('ios')
    expect(ios).toContain('VERIFY_ASSETS: ${{ inputs.verify-assets }}')
    const simulator = step(ios, 'Verify the simulator bundle')
    expect(simulator).toBeGreaterThan(
      step(ios, 'Build web assets for the simulator'),
    )
    expect(simulator).toBeLessThan(step(ios, 'Build for simulator'))
    checked(ios, 'Verify the simulator bundle', "inputs.verify-assets != ''")

    const release = step(ios, 'Verify the release bundle')
    expect(release).toBeGreaterThan(step(ios, 'Rebuild web assets for release'))
    expect(release).toBeLessThan(step(ios, 'Archive and export IPA'))
    checked(
      ios,
      'Verify the release bundle',
      "env.HAS_SIGNING == 'true' && env.IS_RELEASE == 'true' && inputs.verify-assets != ''",
    )
  })
})

/** A YAML block scalar's text as the parser hands it over: dedented. */
function dedent(text: string): string {
  const lines = text.split('\n')
  const indent = Math.min(
    ...lines
      .filter((line) => line.trim() !== '')
      .map((line) => /^ */u.exec(line)?.[0].length ?? 0),
  )
  return lines.map((line) => line.slice(indent)).join('\n')
}

/**
 * Runs one step's own shell as its job would, with PATH and `env` only, and
 * returns the lines it wrote to the file GitHub hands it as `file`.
 */
function runStep(
  id: string,
  name: string,
  file: 'GITHUB_ENV' | 'GITHUB_OUTPUT',
  env: Record<string, string>,
): string[] {
  // A step's text ends where the next one starts, without its newline.
  const script = dedent(block(`${stepText(job(id), name)}\n`, 'run'))
  const dir = mkdtempSync(join(tmpdir(), 'mp-step-'))
  try {
    const written = join(dir, 'written')
    writeFileSync(written, '')
    const result = spawnSync('bash', ['-c', script], {
      env: { PATH: process.env.PATH, [file]: written, ...env },
      encoding: 'utf8',
    })
    expect(result.stderr).toBe('')
    expect(result.status).toBe(0)
    return readFileSync(written, 'utf8').split('\n').filter(Boolean)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

// The store binary of a production dispatch is the one a reviewer installs,
// and it shipped the portable console and the Developer screen: the flag
// that turns them on is a line in the committed .env, and turning it off was
// a line in a checklist. A TestFlight build is a dev build and keeps both.
describe('the portable console in the store binary', () => {
  /**
   * The caller's store-build-env as GitHub renders it for a dispatch pick.
   * An expression this does not know fails the test rather than guessing.
   */
  const render = (target: 'dev' | 'production'): string =>
    renderCaller('store-build-env', dispatch({ 'api-target': target }, 'tag'))

  /** What a job's store export step writes to GITHUB_ENV, by running it. */
  const exported = (id: string, rendered: string): string[] =>
    runStep(id, STORE_EXPORT, 'GITHUB_ENV', { STORE_BUILD_ENV: rendered })

  for (const id of ['android', 'ios-testflight']) {
    it(`${id}: a production dispatch turns it off in the store binary`, () => {
      expect(exported(id, render('production'))).toEqual([
        'MERCURYPITCH_API_TARGET=production',
        'VITE_PORTABLE_CONSOLE=false',
      ])
    })

    it(`${id}: a TestFlight build leaves it to the committed .env`, () => {
      // Nothing at all, not an empty value: a VITE_ variable in the process
      // wins over the env files, so `VITE_PORTABLE_CONSOLE=` would turn the
      // console off in every TestFlight build.
      expect(exported(id, render('dev'))).toEqual([
        'MERCURYPITCH_API_TARGET=dev',
      ])
    })
  }
})

describe('the store binary check', () => {
  interface Verified {
    status: number | null
    ran: string[]
  }

  /**
   * Runs the caller's verify-assets as the reusable workflow does, with
   * `node` stubbed to record each script it was asked to run, and to fail
   * the one named by `failing`.
   */
  const verify = (env: Record<string, string>, failing = ''): Verified => {
    const dir = mkdtempSync(join(tmpdir(), 'mp-verify-'))
    try {
      const log = join(dir, 'ran')
      writeFileSync(
        join(dir, 'node'),
        [
          '#!/bin/sh',
          'echo "$*" >> "$NODE_LOG"',
          'if [ -n "$NODE_FAILS" ]; then',
          '  case "$*" in *"$NODE_FAILS"*) exit 1 ;; esac',
          'fi',
          'exit 0',
          '',
        ].join('\n'),
      )
      chmodSync(join(dir, 'node'), 0o755)
      const result = spawnSync(
        'bash',
        ['-euo', 'pipefail', '-c', dedent(block(CALLER, 'verify-assets'))],
        {
          env: {
            PATH: `${dir}:${process.env.PATH ?? ''}`,
            NODE_LOG: log,
            NODE_FAILS: failing,
            DIST_DIR: 'DIST',
            ANDROID_ASSETS_DIR: 'ANDROID',
            ...env,
          },
          encoding: 'utf8',
        },
      )
      const ran = existsSync(log)
        ? readFileSync(log, 'utf8').split('\n').filter(Boolean)
        : []
      return { status: result.status, ran }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }

  const BUNDLE = 'apps/mercurypitch/scripts/assert-bundle.mjs'
  const CONSOLE = 'scripts/assert-no-portable-console.mjs'

  // `--store-binary` is what adds the floating developer console to the
  // check. Without it the store dist is held only to what a web build is,
  // and the web ships the floating console on purpose.
  it('asserts the production store dist carries no console, the floating one included, before and after cap sync', () => {
    expect(
      verify({ STAGE: 'dist', MERCURYPITCH_API_TARGET: 'production' }),
    ).toEqual({
      status: 0,
      ran: [`${BUNDLE} DIST`, `${CONSOLE} DIST --store-binary`],
    })
    expect(
      verify({ STAGE: 'synced', MERCURYPITCH_API_TARGET: 'production' }),
    ).toEqual({
      status: 0,
      ran: [
        `${BUNDLE} DIST --android-assets ANDROID`,
        `${CONSOLE} DIST --store-binary`,
        `${CONSOLE} ANDROID --store-binary`,
      ],
    })
  })

  it('fails the store build when the console is there', () => {
    expect(
      verify({ STAGE: 'dist', MERCURYPITCH_API_TARGET: 'production' }, CONSOLE)
        .status,
    ).not.toBe(0)
  })

  it('leaves a test build its console', () => {
    expect(verify({ STAGE: 'dist', MERCURYPITCH_API_TARGET: 'dev' })).toEqual({
      status: 0,
      ran: [`${BUNDLE} DIST`],
    })
    expect(verify({ STAGE: 'synced', MERCURYPITCH_API_TARGET: 'dev' })).toEqual(
      { status: 0, ran: [`${BUNDLE} DIST --android-assets ANDROID`] },
    )
    // The check runs under `set -u`: a job with no target at all is a test
    // build, not an unbound variable.
    expect(verify({ STAGE: 'dist' })).toEqual({
      status: 0,
      ran: [`${BUNDLE} DIST`],
    })
  })

  // The line that names the build (store-contents.mjs), in the job's
  // summary: how the owner reads what a run built.
  it("writes the line that names the build to the job's summary", () => {
    expect(
      verify({
        STAGE: 'dist',
        MERCURYPITCH_API_TARGET: 'dev',
        GITHUB_STEP_SUMMARY: 'SUMMARY',
      }),
    ).toEqual({ status: 0, ran: [`${BUNDLE} DIST --summary SUMMARY`] })
    expect(
      verify({
        STAGE: 'synced',
        MERCURYPITCH_API_TARGET: 'production',
        GITHUB_STEP_SUMMARY: 'SUMMARY',
      }),
    ).toEqual({
      status: 0,
      ran: [
        `${BUNDLE} DIST --android-assets ANDROID --summary SUMMARY`,
        `${CONSOLE} DIST --store-binary`,
        `${CONSOLE} ANDROID --store-binary`,
      ],
    })
  })
})

// The debug APK said 0.1.0 whatever it was built from: nothing named it, so
// it carried the build script's fallback, and beside a TestFlight on 0.8.1
// that reads as a stale build. It is named for its run now. Its code stays 1,
// so any debug build still installs over any other.
describe('the version each Android build carries', () => {
  /** What "Resolve release version" writes to GITHUB_OUTPUT, by running it. */
  const resolved = (env: Record<string, string>): Record<string, string> =>
    Object.fromEntries(
      runStep('android', 'Resolve release version', 'GITHUB_OUTPUT', {
        TAG_PREFIX: 'mp-v',
        RUN_NUMBER: '441',
        IS_RELEASE: 'false',
        PR_NUMBER: '0',
        ...env,
      }).map((line) => {
        const at = line.indexOf('=')
        return [line.slice(0, at), line.slice(at + 1)]
      }),
    )

  it('a tag names the release it is, and the debug APK adds its run', () => {
    expect(resolved({ IS_RELEASE: 'true', REF_NAME: 'mp-v0.8.1' })).toEqual({
      name: '0.8.1',
      code: '441',
      'debug-name': '0.8.1+run441',
    })
  })

  it('a pull request is named for its number', () => {
    expect(resolved({ PR_NUMBER: '886', REF_NAME: '886/merge' })).toEqual({
      name: '0.0.0-pr886',
      code: '441',
      'debug-name': '0.0.0-pr886+run441',
    })
  })

  it('a push is named for its branch, not a pull request 0', () => {
    expect(resolved({ REF_NAME: 'main' })).toMatchObject({
      name: '0.0.0-main',
      'debug-name': '0.0.0-main+run441',
    })
    expect(resolved({ REF_NAME: 'feat/some_thing' })).toMatchObject({
      name: '0.0.0-feat-some-thing',
    })
  })

  it('the debug APK takes the name only, and keeps code 1', () => {
    // A code from the run would make an older build a downgrade the package
    // installer refuses, and uninstalling loses what only the phone holds.
    const debug = stepText(job('android'), 'Test, lint, and package debug')
    expect(debug).toContain(
      'VERSION_NAME: ${{ steps.version.outputs.debug-name }}',
    )
    expect(debug).toContain('export "${PREFIX}_VERSION_NAME=$VERSION_NAME"')
    expect(debug).not.toContain('VERSION_CODE')
  })

  it('the store binary keeps the plain name and the run as its code', () => {
    const release = stepText(job('android'), 'Build release bundle and APK')
    expect(release).toContain('VERSION_NAME: ${{ steps.version.outputs.name }}')
    expect(release).toContain('VERSION_CODE: ${{ steps.version.outputs.code }}')
  })
})

// ============================================================
// PR Gate builds each shape the table names
// ============================================================
//
// No pull request runs mercurypitch-mobile.yml, so PR Gate's `mercurypitch`
// job is the native check a pull request gets. It builds what a TestFlight
// build is with nothing asked, what `contents: all` adds, the store contents
// without Cloud and the portraits (until the table has them),
// and the store binary on the production worker, and runs on the store binary
// every check the release runs that needs no secret. Its steps are run here as
// the job runs them, with `pnpm` and `node` stubbed to record what each was
// asked to do and what the build was told.

const PR_GATE = readFileSync(`${WORKFLOWS}pr-gate.yml`, 'utf8')

interface GateStep {
  name: string
  env: Record<string, string>
  run: string
}

/** PR Gate's Mercury Pitch job, its steps in order. */
function gateSteps(): GateStep[] {
  const start = PR_GATE.indexOf('\n  mercurypitch:\n')
  if (start < 0) throw new Error('no mercurypitch job in pr-gate.yml')
  const rest = PR_GATE.slice(start + 1)
  const end = rest.slice(1).search(/\n {2}[a-z-]+:\n/u)
  const jobText = end < 0 ? rest : rest.slice(0, end + 1)
  return jobText
    .split('\n      - ')
    .slice(1)
    .map((chunk) => {
      const text = `\n        ${chunk}\n`
      const env = /\n {8}env:\n((?: {10}.*\n)+)/u.exec(text)?.[1] ?? ''
      const piped = /\n {8}run: \|\n/u.test(text)
      return {
        name: /\n {8}name: (.*)\n/u.exec(text)?.[1] ?? '',
        env: Object.fromEntries(
          env
            .split('\n')
            .filter((line) => line.trim() !== '')
            .map((line) => {
              const at = line.indexOf(':')
              const value = line.slice(at + 1).trim()
              return [
                line.slice(0, at).trim(),
                value.replace(/^'(.*)'$/u, '$1'),
              ]
            }),
        ),
        run: piped
          ? dedent(block(text, 'run'))
          : (/\n {8}run: (.*)\n/u.exec(text)?.[1] ?? ''),
      }
    })
}

interface GateRun {
  /** Each build, the line that built it first, then what ran on it. */
  builds: string[][]
  /** What the job wrote to its summary. */
  summary: string
  /** What the job printed. */
  printed: string
}

let gateRun: GateRun | undefined

/** The job's steps after the example songs are in, run in order. */
function runGate(): GateRun {
  if (gateRun !== undefined) return gateRun
  const dir = mkdtempSync(join(tmpdir(), 'mp-gate-'))
  try {
    const log = join(dir, 'ran')
    const summary = join(dir, 'summary')
    writeFileSync(log, '')
    writeFileSync(summary, '')
    for (const tool of ['pnpm', 'node']) {
      writeFileSync(
        join(dir, tool),
        [
          '#!/bin/sh',
          `echo "${tool} $* [target=\${MERCURYPITCH_API_TARGET-} contents=\${MERCURYPITCH_CONTENTS-} off=\${MERCURYPITCH_OFF-} platform=\${VITE_MERCURYPITCH_NATIVE_PLATFORM-} console=\${VITE_PORTABLE_CONSOLE-}]" >> "$STUB_LOG"`,
          '',
        ].join('\n'),
      )
      chmodSync(join(dir, tool), 0o755)
    }
    const steps = gateSteps()
    const from = steps.findIndex(
      (candidate) =>
        candidate.name === "Fetch the Karaoke room's example songs",
    )
    expect(from).toBeGreaterThan(0)
    let printed = ''
    for (const { name, env, run } of steps.slice(from + 1)) {
      if (run === '') continue
      const result = spawnSync('bash', ['-eo', 'pipefail', '-c', run], {
        env: {
          PATH: `${dir}:${process.env.PATH ?? ''}`,
          STUB_LOG: log,
          GITHUB_STEP_SUMMARY: summary,
          ...env,
        },
        encoding: 'utf8',
      })
      expect(result.stderr, name).toBe('')
      expect(result.status, name).toBe(0)
      printed += result.stdout
    }
    const builds: string[][] = []
    for (const line of readFileSync(log, 'utf8').split('\n')) {
      if (line === '') continue
      const named = line.replaceAll(summary, 'SUMMARY')
      if (named.includes(' vite build ')) builds.push([named])
      else builds.at(-1)?.push(named)
    }
    gateRun = { builds, summary: readFileSync(summary, 'utf8'), printed }
    return gateRun
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

describe("PR Gate's native builds", () => {
  const VITE = 'pnpm --filter @irchiinnuss/mercury-pitch-app exec vite build'
  const BUNDLE =
    'node apps/mercurypitch/scripts/assert-bundle.mjs apps/mercurypitch/dist'
  const ANDROID = 'apps/mercurypitch/android/app/src/main/assets/public'
  const CONSOLE = 'node scripts/assert-no-portable-console.mjs'

  it('builds the store contents with nothing asked, on the dev worker, and asserts them', () => {
    const told = '[target= contents= off= platform= console=]'
    expect(runGate().builds[0]).toEqual([
      `${VITE} ${told}`,
      `${BUNDLE} --summary SUMMARY ${told}`,
    ])
  })

  it('builds all the contents on the dev worker, and asserts every marker', () => {
    const told = '[target= contents=all off= platform= console=]'
    expect(runGate().builds[1]).toEqual([
      `${VITE} ${told}`,
      `${BUNDLE} --summary SUMMARY ${told}`,
    ])
  })

  // The bundle is held to none of Cloud's words, to no portrait and to
  // neither the Piano nor the Guitar page, and to nothing of the party. The
  // Android project synced from it still lists
  // RevenueCat's plugins, which come from package.json: a row of the table
  // changes the bundle and no native file. The pull request that turns one of
  // the rows off in the table takes it out of this build, which the resolver
  // then refuses (a row the store column already has off).
  it('builds the store contents without Cloud, the portraits, Piano, Guitar or the party on the dev worker, asserts them, and syncs Android with its plugins kept', () => {
    const told =
      '[target= contents= off=KARAOKE_IMPORT,LEGEND_PORTRAITS,PIANO_GUITAR,PARTY_HOST platform= console=]'
    expect(runGate().builds[2]).toEqual([
      `${VITE} ${told}`,
      `pnpm --filter @irchiinnuss/mercury-pitch-app exec cap sync android ${told}`,
      `${BUNDLE} --android-assets ${ANDROID} --summary SUMMARY ${told}`,
      `node apps/mercurypitch/scripts/assert-native-plugins.mjs apps/mercurypitch/android/app/src/main/assets/capacitor.plugins.json ${told}`,
    ])
  })

  // The console is not turned off here, as the release does: the config
  // takes it out of a production build by itself, and this is the check
  // that it still does.
  it('builds the store binary on the production worker for each platform, and holds it to carrying no console', () => {
    const android =
      '[target=production contents= off= platform=android console=]'
    const ios = '[target=production contents= off= platform=ios console=]'
    expect(runGate().builds.slice(3)).toEqual([
      [
        `${VITE} ${android}`,
        `pnpm --filter @irchiinnuss/mercury-pitch-app exec cap sync android ${android}`,
        `${BUNDLE} --android-assets ${ANDROID} --summary SUMMARY ${android}`,
        `${CONSOLE} apps/mercurypitch/dist --store-binary ${android}`,
        `${CONSOLE} ${ANDROID} --store-binary ${android}`,
      ],
      [
        `${VITE} ${ios}`,
        `${BUNDLE} --summary SUMMARY ${ios}`,
        `${CONSOLE} apps/mercurypitch/dist --store-binary ${ios}`,
      ],
    ])
  })

  it('names the store binary checks it cannot run, in its log and its summary', () => {
    const { summary, printed } = runGate()
    for (const said of [summary, printed]) {
      expect(said).toContain('VITE_MERCURYPITCH_DISTRIBUTION=store')
      expect(said).toContain('RevenueCat key')
      expect(said).toContain('.github/scripts/artifact-size.sh')
    }
    // And has no key to run the first with: a fake one would make the
    // check pass on something no store build carries.
    expect(PR_GATE).not.toMatch(/VITE_REVENUECAT_(?:IOS|ANDROID)_KEY/u)
  })
})
