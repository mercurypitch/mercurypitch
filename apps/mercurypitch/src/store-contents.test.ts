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
import { PLANNED_LOCALES, PSEUDO_LOCALE as LAYER_PSEUDO_LOCALE, } from '@/lib/i18n/locale'
// @ts-expect-error -- a plain .mjs module with no types, shared with the Vite
// config and with scripts/assert-bundle.mjs.
import { completeLocales, CONTENTS_ENV, languagesLine, LOCALES, OFF_ENV, PSEUDO_LOCALE, resolveContents, shapeLine, shippedLocales, SWITCHES, } from '../store-contents.mjs'

interface Row {
  name: string
  what: string
  store: boolean
  all: boolean
}

interface Resolved {
  contents: string
  switches: Record<string, boolean>
  off: string[]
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
      off: [],
    })
  })

  it('are the store contents on the production worker', () => {
    expect(contentsOf(PRODUCTION, {})).toEqual({
      contents: 'store',
      switches: column('store'),
      off: [],
    })
  })

  it('add what is lined up behind the store when a build asks for all', () => {
    for (const api of [DEV, LOCAL]) {
      expect(contentsOf(api, { [CONTENTS_ENV]: 'all' })).toEqual({
        contents: 'all',
        switches: column('all'),
        off: [],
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

// A row turned off for one build: the build a release would make with that
// row off, built and asserted before anyone has to flip the table (Cloud's
// fallback among them).
describe('rows turned off for one build', () => {
  it('turns the named row off in the store contents, and nothing else', () => {
    expect(contentsOf(DEV, { [OFF_ENV]: 'KARAOKE_IMPORT' })).toEqual({
      contents: 'store',
      switches: { ...column('store'), KARAOKE_IMPORT: false },
      off: ['KARAOKE_IMPORT'],
    })
  })

  it('turns rows off in all the contents as well, a list of them', () => {
    expect(
      contentsOf(LOCAL, {
        [CONTENTS_ENV]: 'all',
        [OFF_ENV]: ' NATIVE_COMMUNITY , KARAOKE_IMPORT ',
      }),
    ).toEqual({
      contents: 'all',
      switches: {
        ...column('all'),
        NATIVE_COMMUNITY: false,
        KARAOKE_IMPORT: false,
      },
      off: ['NATIVE_COMMUNITY', 'KARAOKE_IMPORT'],
    })
  })

  it('is nothing at all when it is empty', () => {
    expect(contentsOf(DEV, { [OFF_ENV]: ' ' })).toEqual(contentsOf(DEV, {}))
  })

  it('is refused on the production worker, whose binary is the table', () => {
    expect(() =>
      contentsOf(PRODUCTION, { [OFF_ENV]: 'KARAOKE_IMPORT' }),
    ).toThrow(/production worker[^]*store-contents\.mjs/u)
  })

  it('refuses a row the table does not have, and names the rows it has', () => {
    for (const asked of ['CLOUD', 'karaoke_import', 'KARAOKE_IMPORT,CLOUD']) {
      expect(() => contentsOf(DEV, { [OFF_ENV]: asked }), asked).toThrow(
        /KARAOKE_IMPORT, PREMIUM_EXERCISES, NATIVE_ONBOARDING/u,
      )
    }
  })

  it('refuses an empty item and a row named twice', () => {
    for (const asked of [
      'KARAOKE_IMPORT,',
      ',KARAOKE_IMPORT',
      'KARAOKE_IMPORT,,PREMIUM_EXERCISES',
    ]) {
      expect(() => contentsOf(DEV, { [OFF_ENV]: asked }), asked).toThrow(
        /an empty item/u,
      )
    }
    expect(() =>
      contentsOf(DEV, { [OFF_ENV]: 'KARAOKE_IMPORT,KARAOKE_IMPORT' }),
    ).toThrow(/twice/u)
  })

  it('refuses a row the asked contents already have off', () => {
    // So a shape's name never claims a change it did not make, and the pull
    // request that turns a row off in the table has to take out the build
    // that turned it off by hand.
    expect(() => contentsOf(DEV, { [OFF_ENV]: 'NATIVE_COMMUNITY' })).toThrow(
      /already have off/u,
    )
  })
})

describe('the table', () => {
  it('holds back Community, the party and the Piano and Guitar rooms from the store build', () => {
    expect(
      ROWS.filter((row) => row.store !== row.all).map((row) => row.name),
    ).toEqual(['PIANO_GUITAR', 'NATIVE_COMMUNITY', 'PARTY_HOST'])
    expect(column('store').NATIVE_COMMUNITY).toBe(false)
  })

  it('ships Cloud, the rooms, the onboarding, the Ear Lab, Progress, Leagues and the portraits', () => {
    expect(column('store')).toEqual({
      KARAOKE_IMPORT: true,
      PREMIUM_EXERCISES: true,
      NATIVE_ONBOARDING: true,
      EAR_LAB_WITH_MERC: true,
      NATIVE_PROGRESS: true,
      PIANO_GUITAR: false,
      NATIVE_LEAGUES: true,
      LEGEND_PORTRAITS: true,
      NATIVE_COMMUNITY: false,
      PARTY_HOST: false,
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

// The line's words, not the table's values: each case below names its own
// switches, so turning a row off in the table changes none of them.
describe('the line that names a build', () => {
  /** Every row on but the ones named. */
  const allBut = (...off: string[]): Record<string, boolean> =>
    Object.fromEntries(ROWS.map((row) => [row.name, !off.includes(row.name)]))

  it('names the contents, the worker and every switch, on one line', () => {
    const line = shapeLine(DEV, {
      contents: 'store',
      switches: allBut('NATIVE_COMMUNITY'),
      off: [],
    }) as string

    expect(line).toBe(
      '[mercurypitch] shape: store contents, worker https://api-dev.mercurypitch.com [dev]: ' +
        'KARAOKE_IMPORT=on PREMIUM_EXERCISES=on NATIVE_ONBOARDING=on ' +
        'EAR_LAB_WITH_MERC=on NATIVE_PROGRESS=on PIANO_GUITAR=on NATIVE_LEAGUES=on ' +
        'LEGEND_PORTRAITS=on NATIVE_COMMUNITY=off PARTY_HOST=on',
    )
    expect(line).not.toContain('\n')
  })

  it('says so when a build names no worker', () => {
    const none = { base: '', target: 'configured', source: 'nothing' }

    expect(
      shapeLine(none, { contents: 'all', switches: allBut(), off: [] }),
    ).toBe(
      '[mercurypitch] shape: all contents, worker (none) [configured]: ' +
        'KARAOKE_IMPORT=on PREMIUM_EXERCISES=on NATIVE_ONBOARDING=on ' +
        'EAR_LAB_WITH_MERC=on NATIVE_PROGRESS=on PIANO_GUITAR=on NATIVE_LEAGUES=on ' +
        'LEGEND_PORTRAITS=on NATIVE_COMMUNITY=on PARTY_HOST=on',
    )
  })

  it('names the rows a build turned off, after its contents', () => {
    expect(
      shapeLine(DEV, {
        contents: 'store',
        switches: allBut('KARAOKE_IMPORT', 'NATIVE_COMMUNITY'),
        off: ['KARAOKE_IMPORT'],
      }),
    ).toBe(
      '[mercurypitch] shape: store contents less KARAOKE_IMPORT, worker https://api-dev.mercurypitch.com [dev]: ' +
        'KARAOKE_IMPORT=off PREMIUM_EXERCISES=on NATIVE_ONBOARDING=on ' +
        'EAR_LAB_WITH_MERC=on NATIVE_PROGRESS=on PIANO_GUITAR=on NATIVE_LEAGUES=on ' +
        'LEGEND_PORTRAITS=on NATIVE_COMMUNITY=off PARTY_HOST=on',
    )
  })
})

// One language at a time, Spanish first: the store column ships what is
// complete and reviewed, and a test build shows what is being translated.
describe('the languages a native build offers', () => {
  const columns = LOCALES as Readonly<Record<'store' | 'all', string[]>>

  it('are English, Spanish, French, Italian and Croatian in the store column, and German besides in all', () => {
    expect(columns).toEqual({
      store: ['en', 'es', 'fr', 'it', 'hr'],
      all: ['en', 'es', 'de', 'fr', 'it', 'hr'],
    })
  })

  it('carry in all every language the store column carries', () => {
    expect(
      columns.store.filter((language) => !columns.all.includes(language)),
    ).toEqual([])
  })

  it('are each a language the app is planned in, English first', () => {
    for (const column of [columns.store, columns.all]) {
      expect(column[0]).toBe('en')
      expect(
        column.filter(
          (language) =>
            !(PLANNED_LOCALES as readonly string[]).includes(language),
        ),
      ).toEqual([])
    }
  })

  it('add the pseudo-language only where the build has the Developer screen', () => {
    expect([
      shippedLocales('store', false),
      shippedLocales('store', true),
      shippedLocales('all', false),
      shippedLocales('all', true),
    ]).toEqual([
      ['en', 'es', 'fr', 'it', 'hr'],
      ['en', 'es', 'fr', 'it', 'hr', 'en-XA'],
      ['en', 'es', 'de', 'fr', 'it', 'hr'],
      ['en', 'es', 'de', 'fr', 'it', 'hr', 'en-XA'],
    ])
  })

  it('are complete in the store column alone, whichever column a build carries', () => {
    expect(completeLocales()).toEqual(['en', 'es', 'fr', 'it', 'hr'])
    expect(completeLocales()).toEqual([...columns.store])
  })

  it('name the pseudo-language as the language layer does', () => {
    expect(PSEUDO_LOCALE).toBe(LAYER_PSEUDO_LOCALE)
  })

  it('are named on a line of their own', () => {
    expect(languagesLine(['en', 'es', 'en-XA'])).toBe(
      '[mercurypitch] Languages: en, es, en-XA',
    )
  })
})
