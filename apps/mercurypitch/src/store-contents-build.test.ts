// ============================================================
// The native config compiles each switch from the table
// ============================================================
//
// store-contents.mjs decides what a build carries; this asks the config
// what it compiles for each kind of build, the way the real build asks it:
// the switches are read from the process, which is set here and restored.
// A store binary is made only from a release tag, so this is how a pull
// request learns what one would carry. assert-bundle.mjs then holds the
// built bundle to the same rows.

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { loadConfigFromFile } from 'vite'
import { afterEach, describe, expect, it, vi } from 'vitest'
// @ts-expect-error -- a plain .mjs module with no types, shared with the Vite
// config and with scripts/assert-bundle.mjs.
import { SWITCHES } from '../store-contents.mjs'

interface Row {
  name: string
  store: boolean
  all: boolean
}

const ROWS = SWITCHES as readonly Row[]
const CONFIG = fileURLToPath(new URL('../vite.config.ts', import.meta.url))
const KEYS = [
  'MERCURYPITCH_API_TARGET',
  'MERCURYPITCH_CONTENTS',
  'MERCURYPITCH_OFF',
] as const

const saved = Object.fromEntries(KEYS.map((key) => [key, process.env[key]]))

afterEach(() => {
  for (const key of KEYS) {
    if (saved[key] === undefined) delete process.env[key]
    else process.env[key] = saved[key]
  }
  vi.restoreAllMocks()
})

/** The config as a build with `env` in the process loads it. */
async function configFor(
  env: Partial<Record<(typeof KEYS)[number], string>>,
): Promise<{ define: Record<string, unknown>; printed: string[] }> {
  for (const key of KEYS) delete process.env[key]
  Object.assign(process.env, env)
  const printed: string[] = []
  vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
    printed.push(args.map(String).join(' '))
  })
  const loaded = await loadConfigFromFile(
    { command: 'build', mode: 'production' },
    CONFIG,
  )
  if (loaded == null) throw new Error(`no vite config at ${CONFIG}`)
  return {
    define: (loaded.config.define ?? {}) as Record<string, unknown>,
    printed,
  }
}

/** Each row's define as the config compiles it, against one column. */
const compiled = (define: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(ROWS.map((row) => [row.name, define[`__${row.name}__`]]))

const column = (shape: 'store' | 'all'): Record<string, string> =>
  Object.fromEntries(ROWS.map((row) => [row.name, JSON.stringify(row[shape])]))

describe('the switches a native build compiles', () => {
  it('are the store contents on the dev worker when nothing is set', async () => {
    const { define } = await configFor({ MERCURYPITCH_API_TARGET: 'dev' })

    expect(compiled(define)).toEqual(column('store'))
    expect(define['import.meta.env.VITE_API_BASE_URL']).toBe(
      JSON.stringify('https://api-dev.mercurypitch.com'),
    )
  }, 60000)

  it('are every switch the table has on the dev worker when asked for all', async () => {
    const { define } = await configFor({
      MERCURYPITCH_API_TARGET: 'dev',
      MERCURYPITCH_CONTENTS: 'all',
    })

    expect(compiled(define)).toEqual(column('all'))
  }, 60000)

  it('are the store contents in the store binary, on the production worker', async () => {
    const { define } = await configFor({
      MERCURYPITCH_API_TARGET: 'production',
    })

    expect(compiled(define)).toEqual(column('store'))
    expect(define['import.meta.env.VITE_PORTABLE_CONSOLE']).toBe(
      JSON.stringify('false'),
    )
  }, 60000)

  it('refuse all on the production worker, before anything is built', async () => {
    await expect(
      configFor({
        MERCURYPITCH_API_TARGET: 'production',
        MERCURYPITCH_CONTENTS: 'all',
      }),
    ).rejects.toThrow(/store-contents\.mjs/u)
  }, 60000)

  it('are named on one line as the build starts', async () => {
    const { printed } = await configFor({
      MERCURYPITCH_API_TARGET: 'dev',
      MERCURYPITCH_CONTENTS: 'all',
    })

    const rows = ROWS.map((row) => `${row.name}=on`).join(' ')
    expect(printed).toContain(
      `[mercurypitch] shape: all contents, worker https://api-dev.mercurypitch.com [dev]: ${rows}`,
    )
  }, 60000)

  it('compile a row the build turned off as off, and say so on the line', async () => {
    const { define, printed } = await configFor({
      MERCURYPITCH_API_TARGET: 'dev',
      MERCURYPITCH_OFF: 'KARAOKE_IMPORT',
    })

    // Cloud off and every other row the store's. The free taste gate
    // (PREMIUM_EXERCISES with KARAOKE_IMPORT, native-build.ts) follows it.
    expect(compiled(define)).toEqual({
      ...column('store'),
      KARAOKE_IMPORT: 'false',
    })
    expect(
      printed.some((line) =>
        line.startsWith(
          '[mercurypitch] shape: store contents less KARAOKE_IMPORT, worker https://api-dev.mercurypitch.com [dev]: KARAOKE_IMPORT=off ',
        ),
      ),
      printed.join('\n'),
    ).toBe(true)
  }, 60000)

  it('refuse a row turned off on the production worker, before anything is built', async () => {
    await expect(
      configFor({
        MERCURYPITCH_API_TARGET: 'production',
        MERCURYPITCH_OFF: 'KARAOKE_IMPORT',
      }),
    ).rejects.toThrow(/MERCURYPITCH_OFF[^]*production worker/u)
  }, 60000)
})

// The test project turns the portable console on (vitest.config.ts), as the
// committed .env does for every build but the store binary: so each dev
// build here has the Developer screen, and with it the pseudo-language.
describe('the languages a native build compiles', () => {
  const languages = (define: Record<string, unknown>): unknown =>
    JSON.parse(String(define.__SHIPPED_LOCALES__))

  it('are the store column and the pseudo-language on the dev worker', async () => {
    const { define } = await configFor({ MERCURYPITCH_API_TARGET: 'dev' })

    expect(languages(define)).toEqual(['en', 'es', 'fr', 'it', 'hr', 'en-XA'])
  }, 60000)

  it('add the languages being translated when a build asks for all', async () => {
    const { define } = await configFor({
      MERCURYPITCH_API_TARGET: 'dev',
      MERCURYPITCH_CONTENTS: 'all',
    })

    expect(languages(define)).toEqual([
      'en',
      'es',
      'de',
      'fr',
      'it',
      'hr',
      'en-XA',
    ])
  }, 60000)

  it('are the store column alone in the store binary', async () => {
    const { define } = await configFor({
      MERCURYPITCH_API_TARGET: 'production',
    })

    expect(languages(define)).toEqual(['en', 'es', 'fr', 'it', 'hr'])
  }, 60000)

  it('are named on a line of their own as the build starts', async () => {
    const { printed } = await configFor({
      MERCURYPITCH_API_TARGET: 'dev',
      MERCURYPITCH_CONTENTS: 'all',
    })

    expect(printed).toContain(
      '[mercurypitch] Languages: en, es, de, fr, it, hr, en-XA',
    )
  }, 60000)
})

// "Match this phone" follows a device only into a language that is complete:
// the store column's, in every build. A test build carries the languages
// being translated too, and a tester reaches those only by choosing one.
describe('the complete languages a native build compiles', () => {
  const complete = (define: Record<string, unknown>): unknown =>
    JSON.parse(String(define.__COMPLETE_LOCALES__))

  it('are the store column in a build that carries all, not every language it offers', async () => {
    const { define } = await configFor({
      MERCURYPITCH_API_TARGET: 'dev',
      MERCURYPITCH_CONTENTS: 'all',
    })

    expect(JSON.parse(String(define.__SHIPPED_LOCALES__))).toEqual([
      'en',
      'es',
      'de',
      'fr',
      'it',
      'hr',
      'en-XA',
    ])
    expect(complete(define)).toEqual(['en', 'es', 'fr', 'it', 'hr'])
  }, 60000)

  it('are the store column in the store binary', async () => {
    const { define } = await configFor({
      MERCURYPITCH_API_TARGET: 'production',
    })

    expect(complete(define)).toEqual(['en', 'es', 'fr', 'it', 'hr'])
  }, 60000)
})

describe('every switch in the table', () => {
  it('has a constant of its own in native-build.ts, read from its own define', () => {
    const source = readFileSync(
      fileURLToPath(
        new URL('../../../src/lib/native-build.ts', import.meta.url),
      ),
      'utf8',
    )
    for (const { name } of ROWS) {
      expect(source, name).toContain(
        `declare const __${name}__: boolean | undefined`,
      )
      // Within its own definition: up to the blank line that ends it.
      expect(source, name).toMatch(
        new RegExp(
          `export const ${name}: boolean =(?:(?!\\n\\n)[^])*?__${name}__`,
          'u',
        ),
      )
    }
  })
})
