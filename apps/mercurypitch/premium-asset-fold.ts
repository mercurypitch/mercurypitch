// ============================================================
// A premium picture, voice or font leaves the build with its switch
// ============================================================
//
// A room behind a switch folds away in a build without it, and its pictures
// did not: Vite emits an image, an audio file or a stylesheet's fonts the
// moment Rollup loads the module that imports it, and Rollup loads a folded
// dynamic import's modules before it tree-shakes them. Measured 2026-10-11,
// the store build carried all five lantern plates (497 KB) with nothing
// naming them; on 28 Oct it carried Merc's stills and Crimson Pro's font
// files the same way. So in a build without a switch, the assets only that
// switch shows resolve to an empty module and are never emitted, at any
// depth inside their folders. Each family rides the switch of the code that
// imports it (apps/mercurypitch/store-contents.mjs has the rows).
// `scripts/assert-bundle.mjs` STAGE 2 checks a built bundle, and
// src/premium-images-build.test.ts checks each fold on every PR.

import { dirname, resolve } from 'node:path'
import type { Plugin } from 'vite'

/**
 * The premium rooms' pictures (the Long note lantern's plates in
 * src/features/long-note/, Echo's sky and stars in src/features/echo/art/,
 * the folders Ng slides and Lip roll paint in, the Warm-up path's night and
 * orbs in src/features/warm-up/art/, Home note's harbour in
 * src/features/home-note/art/, and Leap's cliffs and Harmony's lake in
 * src/features/leap/art/ and src/features/harmony/art/).
 */
const ROOM_PICTURES =
  /\/src\/features\/(?:long-note|echo|ng-slides|lip-roll|warm-up|home-note|leap|harmony)\/(?:[^/]+\/)*[^/]+\.webp$/u

/**
 * The premium rooms' voices (Merc's sung "ooh" set for Echo's calls in
 * src/features/echo/voice/, and his spoken lines beside it and in the voice/
 * folders of the Ear rooms, Long note, Lip roll and Ng slides) and the band
 * First note's demo leads in on (its demo/ folder).
 */
const ROOM_VOICES =
  /\/src\/features\/(?:long-note|echo|ng-slides|lip-roll|warm-up|home-note|first-note|leap|harmony)\/(?:[^/]+\/)*[^/]+\.mp3$/u

/** Merc's spoken lines in the first run (src/onboarding/voice/). */
const ONBOARDING_VOICES =
  /\/apps\/mercurypitch\/src\/onboarding\/voice\/[^/]+\.mp3$/u

/** The Cloud offer's art (src/features/karaoke-room/assets/). */
const OFFER_ART = /\/src\/features\/karaoke-room\/assets\/[^/]+\.webp$/u

/** The Ear Lab with Merc's pictures: Merc's stills and the Wild's
 *  glasshouse (src/features/ear-lab/merc/). */
const MERC_PICTURES =
  /\/src\/features\/ear-lab\/merc\/(?:[^/]+\/)*[^/]+\.webp$/u

/** The Legend room's copies of Merc's stills (shell/legend/stills/). */
const LEGEND_STILLS =
  /\/apps\/mercurypitch\/src\/shell\/legend\/stills\/[^/]+\.webp$/u

/**
 * Merc's serif (Crimson Pro), which only the Ear Lab with Merc's chunk
 * imports (src/features/ear-lab/merc/entry.ts). Matched on the import as
 * written: it is a package, not a file beside its importer.
 */
const MERC_SERIF = /^@fontsource-variable\/crimson-pro\//u

/** Each family of relative imports, and the switch that shows it. */
const FAMILIES: readonly { readonly rides: string; readonly path: RegExp }[] = [
  { rides: 'PREMIUM_EXERCISES', path: ROOM_PICTURES },
  { rides: 'PREMIUM_EXERCISES', path: ROOM_VOICES },
  { rides: 'NATIVE_ONBOARDING', path: ONBOARDING_VOICES },
  { rides: 'KARAOKE_IMPORT', path: OFFER_ART },
  { rides: 'EAR_LAB_WITH_MERC', path: MERC_PICTURES },
  { rides: 'NATIVE_LEAGUES', path: LEGEND_STILLS },
]

/** What a premium picture or voice is in a build without its switch. */
const FOLDED_IMAGE = '\0mercurypitch:folded-premium-image'

/** What Merc's serif is in a build without the Ear Lab with Merc. */
const FOLDED_STYLE = '\0mercurypitch:folded-stage-2-style'

/**
 * The switch a premium asset rides, by the import that asks for it, or null
 * for any other import. A query names the same file: `?url` rides as the
 * bare import does.
 */
export function premiumAssetSwitch(
  source: string,
  importer: string | undefined,
): string | null {
  if (MERC_SERIF.test(source)) return 'EAR_LAB_WITH_MERC'
  if (importer === undefined || !source.startsWith('.')) return null
  const from = dirname(importer.replace(/\?.*$/u, ''))
  const path = resolve(from, source.replace(/\?.*$/u, '')).replace(/\\/gu, '/')
  return FAMILIES.find((family) => family.path.test(path))?.rides ?? null
}

/**
 * The plugin that resolves each premium asset to nothing in a build whose
 * `switches` have its switch off. A switch the map does not name is off.
 */
export function foldPremiumAssets(
  switches: Readonly<Record<string, boolean>>,
): Plugin {
  return {
    name: 'mercurypitch:fold-premium-images',
    enforce: 'pre',
    resolveId(source, importer) {
      const rides = premiumAssetSwitch(source, importer)
      if (rides === null || switches[rides] === true) return null
      return MERC_SERIF.test(source) ? FOLDED_STYLE : FOLDED_IMAGE
    },
    load(id) {
      if (id === FOLDED_STYLE) return ''
      return id === FOLDED_IMAGE ? 'export default ""' : null
    },
  }
}
