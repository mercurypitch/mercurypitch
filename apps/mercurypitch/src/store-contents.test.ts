// ============================================================
// What a native build carries, decided by one table
// ============================================================
//
// Every switch rode KARAOKE_IMPORT, which the worker switch decided, so the
// production worker meant a store build without the rooms, the onboarding,
// Merc's Ear Lab or the native Progress page, and a test build meant all of
// them and Community too. The owner tests from tag pushes and pushes to
// main, which carry no inputs, so the build nobody asks anything of has to
// be the one that ships; and a store binary takes its contents from the
// committed table, never from an input.

import { describe, expect, it } from 'vitest'
// @ts-expect-error -- a plain .mjs module with no types, shared with the Vite
// config and with scripts/assert-bundle.mjs.
import { CONTENTS_ENV, resolveContents, shapeLine, SWITCHES, } from '../store-contents.mjs'

interface Row {
  name: string
  what: string
  store: boolean
  all: boolean
}

interface Resolved {
  contents: string
  switches: Record<string, boolean>
}

const ROWS = SWITCHES as readonly Row[]

const DEV = {
  base: 'https://api-dev.mercurypitch.com',
  target: 'dev',
  source: 'MERCURYPITCH_API_TARGET=dev',
}
const PRODUCTION = {
  base: 'https://api.mercurypitch.com',
  target: 'production',
  source: 'MERCURYPITCH_API_TARGET=production',
}
const LOCAL = {
  base: 'http://localhost:8787',
  target: 'configured',
  source: 'VITE_API_BASE_URL from the process environment',
}

const contentsOf = (api: object, env: Record<string, string>): Resolved =>
  resolveContents(api, env) as Resolved

/** Each row's value in one column of the table. */
const column = (shape: 'store' | 'all'): Record<string, boolean> =>
  Object.fromEntries(ROWS.map((row) => [row.name, row[shape]]))

describe('the contents a native build carries', () => {
  it('are the store contents on the dev worker when nothing is set', () => {
    expect(contentsOf(DEV, {})).toEqual({
      contents: 'store',
      switches: column('store'),
    })
  })

  it('are the store contents on the production worker', () => {
    expect(contentsOf(PRODUCTION, {})).toEqual({
      contents: 'store',
      switches: column('store'),
    })
  })

  it('add what is lined up behind the store when a build asks for all', () => {
    for (const api of [DEV, LOCAL]) {
      expect(contentsOf(api, { [CONTENTS_ENV]: 'all' })).toEqual({
        contents: 'all',
        switches: column('all'),
      })
    }
  })

  it('take the store contents when a build on the dev worker names them', () => {
    expect(contentsOf(DEV, { [CONTENTS_ENV]: 'store' }).contents).toBe('store')
    // An empty value is nothing at all, as an empty worker switch is.
    expect(contentsOf(PRODUCTION, { [CONTENTS_ENV]: ' ' }).contents).toBe(
      'store',
    )
  })

  it('refuses all on the production worker', () => {
    expect(() => contentsOf(PRODUCTION, { [CONTENTS_ENV]: 'all' })).toThrow(
      /store-contents\.mjs/u,
    )
  })

  it('refuses any contents named on the production worker, store as well', () => {
    expect(() => contentsOf(PRODUCTION, { [CONTENTS_ENV]: 'store' })).toThrow(
      /production worker/u,
    )
  })

  it('refuses contents it does not know', () => {
    for (const asked of ['test', 'ALL', 'everything']) {
      expect(() => contentsOf(DEV, { [CONTENTS_ENV]: asked }), asked).toThrow(
        /takes "all"/u,
      )
    }
  })
})

describe('the table', () => {
  it('holds back Community alone from the store build', () => {
    expect(
      ROWS.filter((row) => row.store !== row.all).map((row) => row.name),
    ).toEqual(['NATIVE_COMMUNITY'])
    expect(column('store').NATIVE_COMMUNITY).toBe(false)
  })

  it('ships Cloud, the rooms, the onboarding, the Ear Lab, Progress and Leagues', () => {
    expect(column('store')).toEqual({
      KARAOKE_IMPORT: true,
      PREMIUM_EXERCISES: true,
      NATIVE_ONBOARDING: true,
      EAR_LAB_WITH_MERC: true,
      NATIVE_PROGRESS: true,
      NATIVE_LEAGUES: true,
      NATIVE_COMMUNITY: false,
    })
  })

  it('carries in all every switch the store build carries', () => {
    for (const row of ROWS) {
      if (row.store) expect(row.all, row.name).toBe(true)
    }
  })

  it('says what each switch carries, for the checks that name it', () => {
    for (const row of ROWS) expect(row.what, row.name).not.toBe('')
  })
})

describe('the line that names a build', () => {
  it('names the contents, the worker and every switch, on one line', () => {
    const line = shapeLine(DEV, contentsOf(DEV, {})) as string

    expect(line).toBe(
      '[mercurypitch] shape: store contents, worker https://api-dev.mercurypitch.com [dev]: ' +
        'KARAOKE_IMPORT=on PREMIUM_EXERCISES=on NATIVE_ONBOARDING=on ' +
        'EAR_LAB_WITH_MERC=on NATIVE_PROGRESS=on NATIVE_LEAGUES=on ' +
        'NATIVE_COMMUNITY=off',
    )
    expect(line).not.toContain('\n')
  })

  it('says so when a build names no worker', () => {
    const none = { base: '', target: 'configured', source: 'nothing' }

    expect(shapeLine(none, contentsOf(none, { [CONTENTS_ENV]: 'all' }))).toBe(
      '[mercurypitch] shape: all contents, worker (none) [configured]: ' +
        'KARAOKE_IMPORT=on PREMIUM_EXERCISES=on NATIVE_ONBOARDING=on ' +
        'EAR_LAB_WITH_MERC=on NATIVE_PROGRESS=on NATIVE_LEAGUES=on ' +
        'NATIVE_COMMUNITY=on',
    )
  })
})
