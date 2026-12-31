// ============================================================
// Each premium picture, voice and font leaves a build with its switch
// ============================================================
//
// A room folds away in a build without its switch (src/lib/native-build.ts),
// and its pictures did not: Vite emits an image as Rollup loads the module
// that imports it, which is before tree-shaking drops the room. The native
// config resolves them to an empty module in such a build
// (premium-asset-fold.ts), each family on the switch that shows it: the
// rooms' pictures and voices on PREMIUM_EXERCISES, Merc's lines in the first
// run on NATIVE_ONBOARDING, the Cloud offer's art on KARAOKE_IMPORT, Merc's
// stills and serif on EAR_LAB_WITH_MERC, and the Legend room's copies of his
// stills on NATIVE_LEAGUES.
// `scripts/assert-bundle.mjs` STAGE 2 checks a built bundle. Every row is on
// in the store build today, so the folds are read here with one switch off
// at a time, and the real config is asked that neither build folds any.

import { readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'
import { loadConfigFromFile } from 'vite'
import { describe, expect, it } from 'vitest'
import { foldPremiumAssets, premiumAssetSwitch } from '../premium-asset-fold'
// @ts-expect-error -- a plain .mjs module with no types, shared with the Vite
// config and with scripts/assert-bundle.mjs.
import { SWITCHES } from '../store-contents.mjs'

const FEATURES = fileURLToPath(
  new URL('../../../src/features/', import.meta.url),
)
/** The premium rooms that paint pictures or speak today, by folder, and the
 *  Warm-up's path. */
const ROOMS = [
  'long-note',
  'echo',
  'ng-slides',
  'lip-roll',
  'warm-up',
  'home-note',
  'first-note',
  'leap',
  'harmony',
] as const

/** Every .webp and .mp3 under `dir`, as paths relative to it. */
function picturesIn(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith('.webp') || name.endsWith('.mp3'))
    .map((name) => relative(dir, join(dir, name)))
}

/** Each room's pictures, with the room file that would import them. */
const PICTURES = ROOMS.flatMap((room) => {
  const dir = join(FEATURES, room)
  const importer = join(dir, 'Room.tsx')
  return picturesIn(dir).map((name) => ({ room, name, importer }))
})

const OFFER = join(FEATURES, 'karaoke-room')
const OFFER_ART = picturesIn(join(OFFER, 'assets'))
const ONBOARDING = fileURLToPath(new URL('./onboarding/', import.meta.url))
const ONBOARDING_VOICES = picturesIn(join(ONBOARDING, 'voice'))
const LEGEND = fileURLToPath(new URL('./shell/legend/', import.meta.url))
const LEGEND_STILLS = picturesIn(join(LEGEND, 'stills'))
const MERC = join(FEATURES, 'ear-lab', 'merc')
const MERC_STILLS = picturesIn(join(MERC, 'stills'))
const SERIF = [
  '@fontsource-variable/crimson-pro/wght.css',
  '@fontsource-variable/crimson-pro/wght-italic.css',
]

type Resolve = (source: string, importer: string) => unknown

/** Every import of every premium asset family, each as its importer asks. */
const EVERY_ASSET: readonly { family: string; asks: [string, string] }[] = [
  ...PICTURES.map(({ name, importer }) => ({
    family: 'PREMIUM_EXERCISES',
    asks: [`./${name}`, importer] as [string, string],
  })),
  ...ONBOARDING_VOICES.map((name) => ({
    family: 'NATIVE_ONBOARDING',
    asks: [`./voice/${name}`, join(ONBOARDING, 'merc-spoken.ts')] as [
      string,
      string,
    ],
  })),
  ...OFFER_ART.map((name) => ({
    family: 'KARAOKE_IMPORT',
    asks: [`./assets/${name}`, join(OFFER, 'CloudOffer.tsx')] as [
      string,
      string,
    ],
  })),
  ...MERC_STILLS.map((name) => ({
    family: 'EAR_LAB_WITH_MERC',
    asks: [`./stills/${name}`, join(MERC, 'stills.ts')] as [string, string],
  })),
  ...SERIF.map((sheet) => ({
    family: 'EAR_LAB_WITH_MERC',
    asks: [sheet, join(MERC, 'entry.ts')] as [string, string],
  })),
  ...LEGEND_STILLS.map((name) => ({
    family: 'NATIVE_LEAGUES',
    asks: [`./stills/${name}`, join(LEGEND, 'legend-stills.ts')] as [
      string,
      string,
    ],
  })),
]

const folded = (id: unknown): boolean =>
  typeof id === 'string' && id.startsWith('\0')

/** The fold of a build with every switch on but `off`. */
const foldWithout = (off: string): Resolve => {
  const switches = Object.fromEntries(
    (SWITCHES as readonly { name: string }[]).map(({ name }) => [
      name,
      name !== off,
    ]),
  )
  const plugin = foldPremiumAssets(switches)
  return (source, importer) =>
    (plugin.resolveId as (...args: unknown[]) => unknown).call(
      {},
      source,
      importer,
      { attributes: {}, isEntry: false },
    )
}

/**
 * The fold's resolveId, from this app's config loaded for a build against
 * `target`, which is set in the process and restored afterwards: the
 * switches are read from there, as the real build reads them.
 */
const foldFor = async (target: 'dev' | 'production'): Promise<Resolve> => {
  const saved = process.env.MERCURYPITCH_API_TARGET
  process.env.MERCURYPITCH_API_TARGET = target
  try {
    const path = fileURLToPath(new URL('../vite.config.ts', import.meta.url))
    const loaded = await loadConfigFromFile(
      { command: 'build', mode: 'production' },
      path,
    )
    const fold = (loaded?.config.plugins ?? [])
      .flat()
      .find(
        (plugin): plugin is Plugin =>
          typeof plugin === 'object' &&
          plugin !== null &&
          'name' in plugin &&
          plugin.name === 'mercurypitch:fold-premium-images',
      )
    const resolveId = fold?.resolveId
    if (typeof resolveId !== 'function') {
      throw new Error(`no premium image fold in ${path}`)
    }
    return (source, importer) =>
      (resolveId as (...args: unknown[]) => unknown).call(
        {},
        source,
        importer,
        { attributes: {}, isEntry: false },
      )
  } finally {
    if (saved === undefined) delete process.env.MERCURYPITCH_API_TARGET
    else process.env.MERCURYPITCH_API_TARGET = saved
  }
}

describe('the premium assets there are to fold', () => {
  it('has pictures to fold in every room, so the checks below are not vacuous', () => {
    for (const room of ROOMS) {
      expect(
        PICTURES.filter((picture) => picture.room === room).length,
        room,
      ).toBeGreaterThan(0)
    }
  })

  it("has Merc's voice for Echo to fold, so the voice checks are not vacuous", () => {
    const voices = PICTURES.filter(
      (file) =>
        file.room === 'echo' &&
        /(?:^|\/)echo-merc-ooh-[^/]+\.mp3$/u.test(file.name),
    )
    expect(voices.length).toBe(10)
  })

  it("has Merc's spoken lines to fold in each room he speaks in", () => {
    // Each Ear room's opening and result lines, and the opening lines of
    // Echo, Long note, Lip roll and Ng slides.
    const spoken = {
      'home-note': 10,
      'first-note': 9,
      leap: 10,
      harmony: 12,
      echo: 4,
      'long-note': 5,
      'lip-roll': 4,
      'ng-slides': 4,
    }
    for (const [room, count] of Object.entries(spoken)) {
      const lines = PICTURES.filter(
        (file) =>
          file.room === room &&
          /(?:^|\/)merc-says-[a-z-]+\.mp3$/u.test(file.name),
      )
      expect(lines.length, room).toBe(count)
    }
  })

  it('has his lines in the first run to fold, each named for the bundle check', () => {
    // assert-bundle.mjs finds them in a built bundle by this name.
    const lines = ONBOARDING_VOICES.filter((name) =>
      /^merc-onboarding-[a-z-]+\.mp3$/u.test(name),
    )
    expect(lines).toEqual(ONBOARDING_VOICES)
    expect(lines.length).toBe(36)
  })

  it("has First note's demo band to fold", () => {
    // The clip of Josephine's lead-in its demo plays (demo-band.ts).
    const band = PICTURES.filter(
      (file) =>
        file.room === 'first-note' &&
        /(?:^|\/)demo\/demo-band-[a-z-]+\.mp3$/u.test(file.name),
    )
    expect(band.map((file) => file.name)).toEqual([
      join('demo', 'demo-band-josephine.mp3'),
    ])
  })

  it("has the painted Ear rooms' plates to fold", () => {
    // Home note's harbour, upright and on its side; Leap's valley and its
    // two cliffs; Harmony's lake and its jetty.
    const plates = { 'home-note': 2, leap: 4, harmony: 3 }
    for (const [room, count] of Object.entries(plates)) {
      const art = PICTURES.filter(
        (file) =>
          file.room === room && /(?:^|\/)art\/[^/]+\.webp$/u.test(file.name),
      )
      expect(art.length, room).toBe(count)
    }
  })

  it("has the offer's art and Merc's stills, in both his rooms, to fold", () => {
    expect(OFFER_ART).toContain('paywall-two-lights.webp')
    for (const stills of [MERC_STILLS, LEGEND_STILLS]) {
      expect(stills).toEqual(
        expect.arrayContaining([
          'merc-listen.webp',
          'merc-celebrate.webp',
          'merc-point.webp',
        ]),
      )
    }
  })

  it('names only switches the table has', () => {
    const names = (SWITCHES as readonly { name: string }[]).map(
      ({ name }) => name,
    )
    for (const { asks } of EVERY_ASSET) {
      expect(names).toContain(premiumAssetSwitch(...asks))
    }
  })
})

describe('the premium assets in a native build', () => {
  it('are all kept in the store binary and in a dev build, which carry every switch they ride', async () => {
    for (const target of ['production', 'dev'] as const) {
      const fold = await foldFor(target)
      for (const { asks } of EVERY_ASSET) {
        expect(fold(...asks), `${target}: ${asks[0]}`).toBeNull()
      }
    }
  }, 60000)

  it('each resolve to nothing in a build without their switch, and only there', () => {
    for (const off of [
      'PREMIUM_EXERCISES',
      'NATIVE_ONBOARDING',
      'KARAOKE_IMPORT',
      'EAR_LAB_WITH_MERC',
      'NATIVE_LEAGUES',
    ]) {
      const fold = foldWithout(off)
      for (const { family, asks } of EVERY_ASSET) {
        expect(folded(fold(...asks)), `${off} off: ${asks[0]}`).toBe(
          family === off,
        )
      }
    }
  })

  it('fold a picture asked for by URL as the bare import folds', () => {
    const fold = foldWithout('EAR_LAB_WITH_MERC')

    expect(
      folded(fold('./stills/merc-point.webp?url', join(MERC, 'stills.ts'))),
    ).toBe(true)
  })

  it('leave every other picture, voice and font to Vite', () => {
    const fold = foldWithout('PREMIUM_EXERCISES')
    const elsewhere = join(FEATURES, 'path/Path.tsx')

    expect(fold('./backdrop.webp', elsewhere)).toBeNull()
    expect(fold('./ding.mp3', elsewhere)).toBeNull()
    expect(
      foldWithout('EAR_LAB_WITH_MERC')(
        '@fontsource-variable/inter/wght.css',
        join(MERC, 'entry.ts'),
      ),
    ).toBeNull()
  })
})
