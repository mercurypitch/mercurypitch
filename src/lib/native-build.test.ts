// ============================================================
// The build constants, as each build compiles them
// ============================================================
//
// Under vitest nothing is defined, so the module reads the way it does when
// an identifier is missing. Each case below defines what a build would and
// reads the module afresh: the web build, and a native build with the
// switches apps/mercurypitch/store-contents.mjs gave it. Each switch has a
// define of its own, so one can be off while the others are on, and none of
// them can be switched on by a define in the web build.

import { afterEach, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from './native-build'

async function readAs(
  defines: Record<string, unknown>,
): Promise<typeof NativeBuild> {
  for (const [name, value] of Object.entries(defines)) {
    vi.stubGlobal(name, value)
  }
  vi.resetModules()
  return import('./native-build')
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetModules()
})

/** The switches a native build compiles from the table, by constant. */
const SWITCHES = [
  'KARAOKE_IMPORT',
  'PREMIUM_EXERCISES',
  'NATIVE_ONBOARDING',
  'EAR_LAB_WITH_MERC',
  'NATIVE_PROGRESS',
  'NATIVE_LEAGUES',
  'NATIVE_COMMUNITY',
] as const

type Switch = (typeof SWITCHES)[number]

/** Every switch's define, each set to `value`. */
const everySwitch = (value: boolean): Record<string, boolean> =>
  Object.fromEntries(SWITCHES.map((name) => [`__${name}__`, value]))

const valuesOf = (build: typeof NativeBuild): Record<Switch, boolean> =>
  Object.fromEntries(SWITCHES.map((name) => [name, build[name]])) as Record<
    Switch,
    boolean
  >

describe('the Karaoke import and where it separates', () => {
  it("are off, and the page's own origin, when nothing is defined", async () => {
    const build = await readAs({})

    expect([build.KARAOKE_IMPORT, build.UVR_ORIGIN]).toEqual([false, ''])
  })

  it('are on, on the host that goes with the worker, in a native build that says so', async () => {
    const build = await readAs({
      __NATIVE_BUILD__: true,
      __KARAOKE_IMPORT__: true,
      __UVR_ORIGIN__: 'https://mercurypitch.com',
    })

    expect([build.KARAOKE_IMPORT, build.UVR_ORIGIN]).toEqual([
      true,
      'https://mercurypitch.com',
    ])
  })

  it('are off in a native build that does not say', async () => {
    const build = await readAs({ __NATIVE_BUILD__: true })

    expect([build.KARAOKE_IMPORT, build.UVR_ORIGIN]).toEqual([false, ''])
  })

  it('cannot be switched on, or sent elsewhere, in the web build', async () => {
    const build = await readAs({
      __NATIVE_BUILD__: false,
      __KARAOKE_IMPORT__: true,
      __UVR_ORIGIN__: 'https://mercurypitch.com',
    })

    expect([build.KARAOKE_IMPORT, build.UVR_ORIGIN]).toEqual([false, ''])
  })
})

describe('the switches a native build compiles from the table', () => {
  it('are each on exactly where their own define says so', async () => {
    for (const name of SWITCHES) {
      const build = await readAs({
        __NATIVE_BUILD__: true,
        ...everySwitch(false),
        [`__${name}__`]: true,
      })

      expect(valuesOf(build), name).toEqual(
        Object.fromEntries(SWITCHES.map((other) => [other, other === name])),
      )
      vi.unstubAllGlobals()
    }
  })

  it('are off in a native build that defines none of them, Leagues aside', async () => {
    const build = await readAs({ __NATIVE_BUILD__: true })

    expect(valuesOf(build)).toEqual({
      KARAOKE_IMPORT: false,
      PREMIUM_EXERCISES: false,
      NATIVE_ONBOARDING: false,
      EAR_LAB_WITH_MERC: false,
      NATIVE_PROGRESS: false,
      // On where a native build does not define it, as before the table,
      // and on in the web build and the suite, which never read it.
      NATIVE_LEAGUES: true,
      NATIVE_COMMUNITY: false,
    })
  })

  it('cannot be switched on in the web build, which opens its own Ear Lab', async () => {
    const build = await readAs({
      __NATIVE_BUILD__: false,
      ...everySwitch(true),
    })

    expect(valuesOf(build)).toEqual({
      KARAOKE_IMPORT: false,
      PREMIUM_EXERCISES: false,
      NATIVE_ONBOARDING: false,
      // WEB_ROOMS: the web's exercises are as good as the native app's.
      EAR_LAB_WITH_MERC: true,
      NATIVE_PROGRESS: false,
      NATIVE_LEAGUES: true,
      NATIVE_COMMUNITY: false,
    })
  })
})

describe('the free taste gate', () => {
  it('holds the rooms back exactly where they and Cloud are both on', async () => {
    const gate = async (rooms: boolean, cloud: boolean): Promise<boolean> => {
      const build = await readAs({
        __NATIVE_BUILD__: true,
        __PREMIUM_EXERCISES__: rooms,
        __KARAOKE_IMPORT__: cloud,
      })
      vi.unstubAllGlobals()
      return build.PREMIUM_GATE
    }

    expect([
      await gate(true, true),
      await gate(true, false),
      await gate(false, true),
      await gate(false, false),
    ]).toEqual([true, false, false, false])
  })

  it('is off when nothing is defined, and in the web build', async () => {
    expect((await readAs({})).PREMIUM_GATE).toBe(false)
    vi.unstubAllGlobals()
    expect(
      (await readAs({ __NATIVE_BUILD__: false, ...everySwitch(true) }))
        .PREMIUM_GATE,
    ).toBe(false)
  })
})
