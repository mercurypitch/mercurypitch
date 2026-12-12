// ============================================================
// assert-bundle holds a bundle to the table, switch by switch
// ============================================================
//
// STAGE 2 names the pieces each switch of store-contents.mjs carries. A
// build must carry every piece of a switch it has on and none of one it has
// off, and a check that fails says which switch, in the build's own words:
// "the store build carries Community". The pieces are filed under headings,
// so a line added at the end of the list (the native Progress page's, today)
// is carried with the switch above it. The line that names the build is
// printed, and written to the job's summary when the workflow asks. And node
// runs the checks by any path to the script, through a symlinked folder or
// one with a space in its name, where a run that skipped them would exit 0
// and pass any bundle.

import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import { SWITCHES } from '../store-contents.mjs'
import { KARAOKE_STAGE_2, markersBySwitch, switchChecks, } from './assert-bundle.mjs'

const SCRIPT = fileURLToPath(new URL('./assert-bundle.mjs', import.meta.url))
const NAMES = SWITCHES.map(({ name }) => name)

const COMMUNITY = [
  'shell-community',
  'shell-shared-result',
  'Sign in to see your runs, your best and your streak here.',
  'mp:community-card',
  'What other singers shared',
  'M17.6 13.7a6.5 6.5 0 0 1 3.4 5.8',
]

/** Each switch's value in one column of the table. */
const column = (shape) =>
  Object.fromEntries(SWITCHES.map((row) => [row.name, row[shape]]))

/** A bundle that carries every piece but those `left` keeps out. */
const carrying =
  (left = () => false) =>
  (needle) =>
    left(needle) ? [] : ['assets/index-abcdefgh.js']

const isCommunity = (needle) => COMMUNITY.includes(needle)

const failed = (checks) => checks.filter((check) => !check.ok)

describe('the pieces each switch carries', () => {
  it('files every piece under switches the table has', () => {
    const markers = markersBySwitch(KARAOKE_STAGE_2)

    expect(markers.length).toBeGreaterThan(100)
    for (const { needle, carriedWith } of markers) {
      const names = carriedWith.all ?? carriedWith.any
      expect(names.length, String(needle)).toBeGreaterThan(0)
      for (const name of names) expect(NAMES, String(needle)).toContain(name)
    }
  })

  it("files Community's pieces, and only those, under its own switch", () => {
    const community = markersBySwitch(KARAOKE_STAGE_2).filter(
      ({ carriedWith }) =>
        (carriedWith.all ?? carriedWith.any).includes('NATIVE_COMMUNITY'),
    )

    expect(community.map(({ needle }) => needle)).toEqual(COMMUNITY)
  })

  it('carries a line added at the end of the list with the native Progress page', () => {
    const markers = markersBySwitch([
      ...KARAOKE_STAGE_2,
      [
        'native-constellation',
        "the native Progress page's Voice Constellation",
      ],
    ])

    expect(markers.at(-1)).toMatchObject({
      needle: 'native-constellation',
      carriedWith: { all: ['NATIVE_PROGRESS'] },
    })
  })

  it('refuses a piece before any heading, and a switch the table does not have', () => {
    expect(() => markersBySwitch([['orphan', 'a piece']])).toThrow(/heading/u)
    expect(() =>
      markersBySwitch([{ all: ['NATIVE_KARAOKE'] }, ['piece', 'a piece']]),
    ).toThrow(/NATIVE_KARAOKE/u)
  })
})

describe('the switch checks on a bundle', () => {
  const check = (shape, carriedIn, platform = '') =>
    switchChecks({
      root: 'dist',
      contents: shape,
      switches: column(shape),
      platform,
      carriedIn,
      synced: false,
    })

  it('pass a store build that carries everything it has on, and nothing of Community', () => {
    expect(failed(check('store', carrying(isCommunity)))).toEqual([])
  })

  it('say what each passing check found, in words a log reads', () => {
    // An iOS build folds Play's review access away; any other carries it.
    const passed = (platform) =>
      check(
        'store',
        carrying(
          (needle) =>
            isCommunity(needle) ||
            (platform === 'ios' && needle === 'api/billing/review-access'),
        ),
        platform,
      ).map(({ label }) => label)

    expect(passed('android')).toContain(
      "dist: the store build carries Play's review access (1 piece, KARAOKE_IMPORT=on for android)",
    )
    expect(passed('ios')).toContain(
      "dist: the store build carries no Play's review access, as KARAOKE_IMPORT=on for ios says",
    )
    expect(passed('')).toContain(
      "dist: the store build carries Play's review access (1 piece, KARAOKE_IMPORT=on for no named platform)",
    )
    expect(passed('')).toContain(
      'dist: the store build carries the native onboarding with the Karaoke import and Mercury Pitch Cloud (2 pieces, NATIVE_ONBOARDING=on and KARAOKE_IMPORT=on)',
    )
  })

  it('fail a store build that carries Community, and say so', () => {
    const failures = failed(check('store', carrying()))

    expect(failures.map(({ label }) => label)).toEqual([
      'dist: the store build carries Community, which NATIVE_COMMUNITY=off holds back',
    ])
    for (const marker of COMMUNITY) {
      expect(failures[0].fix).toContain(marker)
    }
  })

  it('pass a build with all the contents that carries every piece', () => {
    expect(failed(check('all', carrying()))).toEqual([])
  })

  it('fail a build with all the contents that is missing Community', () => {
    const failures = failed(check('all', carrying(isCommunity)))

    expect(failures.map(({ label }) => label)).toEqual([
      'dist: this build is missing pieces of Community, which NATIVE_COMMUNITY=on compiles in',
    ])
    expect(failures[0].fix).toContain('shell-community')
  })

  it('fail a store build missing a piece of the native Progress page, naming it', () => {
    const failures = failed(
      check(
        'store',
        carrying(
          (needle) => isCommunity(needle) || needle === 'shell-progress',
        ),
      ),
    )

    expect(failures.map(({ label }) => label)).toEqual([
      'dist: the store build is missing pieces of the native Progress page, which NATIVE_PROGRESS=on compiles in',
    ])
    expect(failures[0].fix).toMatch(/^Missing: shell-progress \(/u)
  })

  it("hold an iOS build to none of Play's review access, and any other to all of it", () => {
    const review = (needle) => needle === 'api/billing/review-access'

    expect(failed(check('store', carrying(isCommunity), 'ios'))).toEqual([
      expect.objectContaining({
        label: expect.stringContaining("Play's review access"),
      }),
    ])
    expect(
      failed(
        check(
          'store',
          carrying((needle) => isCommunity(needle) || review(needle)),
          'ios',
        ),
      ),
    ).toEqual([])
    expect(
      failed(
        check(
          'store',
          carrying((needle) => isCommunity(needle) || review(needle)),
          'android',
        ),
      ),
    ).toEqual([
      expect.objectContaining({
        label: expect.stringContaining("Play's review access"),
      }),
    ])
  })
})

describe('the line that names the build', () => {
  const scratch = mkdtempSync(join(tmpdir(), 'assert-bundle-'))
  afterAll(() => rmSync(scratch, { recursive: true, force: true }))

  /** The script on an empty bundle, with only `env` asked of the build. */
  const run = (env, args = []) => {
    const clean = { ...process.env }
    for (const key of [
      'MERCURYPITCH_API_TARGET',
      'MERCURYPITCH_CONTENTS',
      'GITHUB_STEP_SUMMARY',
      'VITE_MERCURYPITCH_NATIVE_PLATFORM',
    ]) {
      delete clean[key]
    }
    return spawnSync(process.execPath, [SCRIPT, scratch, ...args], {
      env: { ...clean, ...env },
      encoding: 'utf8',
      timeout: 60000,
    })
  }

  it('is printed, and added to the summary it is given', () => {
    const summary = join(scratch, 'summary.md')
    const result = run({ MERCURYPITCH_API_TARGET: 'dev' }, [
      '--summary',
      summary,
    ])
    const line =
      '[mercurypitch] shape: store contents, worker https://api-dev.mercurypitch.com [dev]: ' +
      'KARAOKE_IMPORT=on PREMIUM_EXERCISES=on NATIVE_ONBOARDING=on ' +
      'EAR_LAB_WITH_MERC=on NATIVE_PROGRESS=on NATIVE_LEAGUES=on ' +
      'NATIVE_COMMUNITY=off'

    expect(result.stdout.split('\n')).toContain(line)
    expect(readFileSync(summary, 'utf8')).toBe(
      `- \`${line}\`, checked in ${scratch}\n`,
    )
    // The bundle is empty, so its other checks fail.
    expect(result.status).toBe(1)
  })

  it('is not printed, and the check fails, for all on the production worker', () => {
    const result = run({
      MERCURYPITCH_API_TARGET: 'production',
      MERCURYPITCH_CONTENTS: 'all',
    })

    expect(result.stdout).not.toContain('[mercurypitch] shape:')
    expect(result.stdout).toContain('FAIL  the requested contents resolve')
    expect(result.stderr).toContain('store-contents.mjs')
    expect(result.status).toBe(1)
  })
})

describe('the script, by whatever path node is given', () => {
  // With no bundle named, the script says how to call it and fails: proof
  // that its checks ran. Where they do not run, it exits 0 having printed
  // and checked nothing.
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'assert-bundle-')))
  afterAll(() => rmSync(root, { recursive: true, force: true }))

  const USAGE = 'usage: node scripts/assert-bundle.mjs <distDir>'

  /** Node, on the script at `path`, with nothing asked of it. */
  const runAt = (path) =>
    spawnSync(process.execPath, [path], { encoding: 'utf8', timeout: 60000 })

  it('runs the checks through a symlinked folder', () => {
    const linked = join(root, 'linked')
    symlinkSync(dirname(SCRIPT), linked, 'dir')

    const result = runAt(join(linked, 'assert-bundle.mjs'))

    expect(result.stderr).toContain(USAGE)
    expect(result.status).toBe(1)
  })

  it('runs the checks from a folder whose name has a space', () => {
    // A real folder, as a link would resolve to the checkout's own path,
    // which has none. The script is copied in, and the modules beside it and
    // one folder up are linked, so they load from the checkout with their
    // own imports.
    const app = join(root, 'mercury pitch')
    const scripts = join(app, 'scripts')
    mkdirSync(scripts, { recursive: true })
    copyFileSync(SCRIPT, join(scripts, 'assert-bundle.mjs'))
    for (const [from, to] of [
      [join(dirname(SCRIPT), '..'), app],
      [dirname(SCRIPT), scripts],
    ]) {
      for (const name of readdirSync(from)) {
        if (name.endsWith('.mjs') && name !== 'assert-bundle.mjs')
          symlinkSync(join(from, name), join(to, name))
      }
    }

    const result = runAt(join(scripts, 'assert-bundle.mjs'))

    expect(result.stderr).toContain(USAGE)
    expect(result.status).toBe(1)
  })

  it('does not run the checks when imported, with no script given to node', () => {
    const result = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '--eval',
        `await import(${JSON.stringify(pathToFileURL(SCRIPT).href)})`,
      ],
      { encoding: 'utf8', timeout: 60000 },
    )

    expect(result.stdout).toBe('')
    expect(result.status).toBe(0)
  })
})
