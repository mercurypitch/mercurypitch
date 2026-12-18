// ============================================================
// LANGUAGES holds a bundle's languages to its build
// ============================================================
//
// A surface's id and each catalog's are strings in the bundle, so the
// strings a build's chunks carry say which surfaces it has and in which
// languages. A language the store ships has a catalog for every surface, a
// language a test build offers besides lists its gaps, no catalog is in a
// language the build does not offer or without its surface, and the
// pseudo-language is in a build exactly when the build offers it. Cloud's
// messages, in `*.cloud.messages.ts`, are filed under KARAOKE_IMPORT, so
// STAGE 2 holds them to Cloud's switch.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import { PSEUDO_LANGUAGE } from '@/lib/i18n/pseudo'
import { KARAOKE_STAGE_2, markersBySwitch } from './assert-bundle.mjs'
import { bundleMarkers, cloudCopyCheck, cloudSurfaces, languagesChecks, PSEUDO_MARKER, } from './bundle-languages.mjs'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')

const MAIN = 'assets/index-abcdefgh.js'
const SPANISH = 'assets/i18n-es-abcdefgh.js'

/** The strings of a bundle, each in `file`. */
const strings = (file, ...literals) =>
  literals.map((literal) => ({ file, literal }))

/** LANGUAGES on a bundle of `literals`, for a build offering `languages`. */
const check = ({
  literals,
  languages = ['en'],
  storeLanguages = ['en'],
  contents = 'store',
}) =>
  languagesChecks({
    root: 'dist',
    contents,
    languages,
    storeLanguages,
    literals: () => literals,
  })

const failed = (checks) => checks.filter(({ ok }) => !ok)
const labels = (checks) => checks.map(({ label }) => label)

describe("a bundle's markers", () => {
  it('names its surfaces, its catalogs by language with the file each is in, and the files with the pseudo-language', () => {
    const markers = bundleMarkers([
      ...strings(MAIN, 'i18n:league', 'i18n:duration-words', 'i18n:pseudo'),
      ...strings(SPANISH, 'i18n:league.es', 'i18n:duration-words.es'),
      ...strings('assets/i18n-hr-abcdefgh.js', 'i18n:league.hr'),
      // Not markers: a word that only starts like one, a capital, a
      // longer suffix, a sentence that says one.
      ...strings(MAIN, 'i18n:', 'i18n:League', 'i18n:league.es.old'),
      ...strings(MAIN, 'see i18n:league', 'i18n:league.es '),
    ])

    expect(markers.surfaces).toEqual(['i18n:duration-words', 'i18n:league'])
    expect(
      Object.fromEntries(
        [...markers.catalogs].map(([language, catalogs]) => [
          language,
          Object.fromEntries(catalogs),
        ]),
      ),
    ).toEqual({
      es: { 'i18n:league': SPANISH, 'i18n:duration-words': SPANISH },
      hr: { 'i18n:league': 'assets/i18n-hr-abcdefgh.js' },
    })
    expect(markers.pseudo).toEqual([MAIN])
  })

  it("looks for the pseudo-language's marker as pseudo.ts spells it", () => {
    expect(PSEUDO_MARKER).toBe(PSEUDO_LANGUAGE.marker)
  })
})

describe('LANGUAGES', () => {
  it('passes the store build, English only, with no catalog and no pseudo-language', () => {
    const checks = check({
      literals: strings(MAIN, 'i18n:league', 'i18n:duration-words'),
    })

    expect(failed(checks)).toEqual([])
    expect(labels(checks)).toEqual([
      'dist: the store build carries no catalog in a language it does not offer (it offers en)',
      'dist: the store build carries each catalog with its surface',
      'dist: the store build cannot show the pseudo-language, as its languages say',
    ])
  })

  it('fails a store build missing a catalog in a language the store ships, naming each surface', () => {
    const checks = check({
      languages: ['en', 'es'],
      storeLanguages: ['en', 'es'],
      literals: [
        ...strings(MAIN, 'i18n:league', 'i18n:duration-words', 'i18n:rooms'),
        ...strings(SPANISH, 'i18n:league.es'),
      ],
    })

    expect(labels(failed(checks))).toEqual([
      'dist: the store build is missing es catalogs, and the store ships es',
    ])
    expect(failed(checks)[0].fix).toMatch(
      /^No es catalog for i18n:duration-words, i18n:rooms\. /u,
    )
    expect(failed(checks)[0].fix).toContain('<surface>.messages.es.ts')
  })

  it('passes a store build with a catalog for every surface in a language the store ships', () => {
    const checks = check({
      languages: ['en', 'es'],
      storeLanguages: ['en', 'es'],
      literals: [
        ...strings(MAIN, 'i18n:league', 'i18n:duration-words'),
        ...strings(SPANISH, 'i18n:league.es', 'i18n:duration-words.es'),
      ],
    })

    expect(failed(checks)).toEqual([])
    expect(labels(checks)[0]).toBe(
      'dist: the store build has its es catalog for each of its 2 surfaces, as the store ships es',
    )
  })

  it('lists the gaps of a language a test build offers while it is translated, and passes', () => {
    const checks = check({
      contents: 'all',
      languages: ['en', 'es', 'en-XA'],
      literals: [
        ...strings(MAIN, 'i18n:league', 'i18n:duration-words', 'i18n:pseudo'),
        ...strings(SPANISH, 'i18n:league.es'),
      ],
    })

    expect(failed(checks)).toEqual([])
    expect(labels(checks)).toEqual([
      'dist: this build offers es, being translated: a catalog for 1 of its 2 surfaces, not yet for i18n:duration-words',
      'dist: this build carries no catalog in a language it does not offer (it offers en, es, en-XA)',
      'dist: this build carries each catalog with its surface',
      'dist: this build can show the pseudo-language, which it offers beside the Developer screen',
    ])
  })

  it('fails a build carrying a catalog in a language it does not offer, naming the catalog and its file', () => {
    const checks = check({
      literals: [
        ...strings(MAIN, 'i18n:league'),
        ...strings(SPANISH, 'i18n:league.es'),
      ],
    })

    expect(labels(failed(checks))).toEqual([
      'dist: the store build carries catalogs in a language it does not offer',
    ])
    expect(failed(checks)[0].fix).toMatch(
      /^Found i18n:league\.es in assets\/i18n-es-abcdefgh\.js\. The build offers en /u,
    )
  })

  it('fails a build carrying a catalog without its surface, as a Cloud catalog left behind would be', () => {
    const checks = check({
      contents: 'store less KARAOKE_IMPORT',
      languages: ['en', 'es'],
      literals: [
        ...strings(MAIN, 'i18n:league'),
        ...strings(SPANISH, 'i18n:league.es', 'i18n:cloud-offer.es'),
      ],
    })

    expect(labels(failed(checks))).toEqual([
      'dist: this build carries catalogs without their surface',
    ])
    expect(failed(checks)[0].fix).toMatch(
      /^Found i18n:cloud-offer\.es in assets\/i18n-es-abcdefgh\.js\. /u,
    )
  })

  it('fails a build that offers the pseudo-language and cannot show it', () => {
    const checks = check({
      languages: ['en', 'en-XA'],
      contents: 'all',
      literals: strings(MAIN, 'i18n:league'),
    })

    expect(labels(failed(checks))).toEqual([
      'dist: this build offers the pseudo-language and cannot show it',
    ])
  })

  it('passes a build that offers the pseudo-language and has no surface to show it on', () => {
    const checks = check({
      languages: ['en', 'en-XA'],
      contents: 'all',
      literals: strings(MAIN, 'Sing it again'),
    })

    expect(failed(checks)).toEqual([])
    expect(labels(checks)).toContain(
      'dist: this build offers the pseudo-language, and carries no surface to show it on',
    )
  })

  it('fails a store build that carries the pseudo-language, naming the file', () => {
    const checks = check({
      literals: strings(MAIN, 'i18n:league', 'i18n:pseudo'),
    })

    expect(labels(failed(checks))).toEqual([
      'dist: the store build carries the pseudo-language, which it does not offer',
    ])
    expect(failed(checks)[0].fix).toMatch(
      /^Found i18n:pseudo in assets\/index-abcdefgh\.js\. /u,
    )
  })
})

describe("Cloud's messages", () => {
  const scratch = mkdtempSync(join(tmpdir(), 'bundle-languages-'))
  afterAll(() => rmSync(scratch, { recursive: true, force: true }))

  /** A file in the scratch repository. */
  const put = (file, text) => {
    mkdirSync(dirname(join(scratch, file)), { recursive: true })
    writeFileSync(join(scratch, file), text)
  }

  const cloudOffer = {
    file: 'src/features/karaoke-room/cloud-offer.cloud.messages.ts',
    id: 'i18n:cloud-offer',
  }
  const cloudGroup = {
    file: 'apps/mercurypitch/src/shell/settings/cloud-group.cloud.messages.ts',
    id: 'i18n:cloud-group',
  }

  it('are read from every `*.cloud.messages.ts` module under both source roots, each id as its defineCopy spells it', () => {
    put(
      cloudOffer.file,
      "export const CLOUD_OFFER = /* @__PURE__ */ defineCopy('i18n:cloud-offer', EN, {\n  es: () => import('./cloud-offer.cloud.messages.es'),\n})\n",
    )
    put(
      cloudGroup.file,
      'export const CLOUD_GROUP = /* @__PURE__ */ defineCopy(\n  "i18n:cloud-group",\n  EN,\n)\n',
    )
    // A catalog, a shared surface and a test are not Cloud surfaces.
    put(
      'src/features/karaoke-room/cloud-offer.cloud.messages.es.ts',
      "export const MESSAGES = registerCatalog('i18n:cloud-offer.es', {})\n",
    )
    put(
      'src/features/league/league.messages.ts',
      "export const LEAGUE = defineCopy('i18n:league', EN)\n",
    )
    put(
      'src/features/league/league.cloud.messages.test.ts',
      "defineCopy('i18n:not-a-surface', EN)\n",
    )

    expect(cloudSurfaces(scratch)).toEqual([cloudOffer, cloudGroup])
  })

  it('pass when each is filed under KARAOKE_IMPORT, with other switches or alone', () => {
    const result = cloudCopyCheck({
      surfaces: [cloudOffer, cloudGroup],
      pieces: [
        {
          needle: 'i18n:cloud-offer',
          carriedWith: { all: ['KARAOKE_IMPORT'] },
        },
        {
          needle: 'i18n:cloud-group',
          carriedWith: { all: ['NATIVE_ONBOARDING', 'KARAOKE_IMPORT'] },
        },
      ],
    })

    expect(result).toEqual({
      ok: true,
      label:
        "Cloud's messages are filed under KARAOKE_IMPORT in KARAOKE_STAGE_2 (2 surfaces in *.cloud.messages.ts)",
      fix: '',
    })
  })

  it('fail when one is not filed, or filed under a switch that is not Cloud, naming the id and the file', () => {
    const result = cloudCopyCheck({
      surfaces: [cloudOffer, cloudGroup],
      pieces: [
        {
          needle: 'i18n:cloud-group',
          carriedWith: { all: ['PREMIUM_EXERCISES'] },
        },
        {
          needle: 'i18n:cloud-group',
          carriedWith: { any: ['EAR_LAB_WITH_MERC', 'KARAOKE_IMPORT'] },
        },
      ],
    })

    expect(result.ok).toBe(false)
    expect(result.label).toBe(
      "Cloud's messages are not all filed under KARAOKE_IMPORT in KARAOKE_STAGE_2",
    )
    expect(result.fix).toMatch(
      /^Not filed: i18n:cloud-offer \(src\/features\/karaoke-room\/cloud-offer\.cloud\.messages\.ts\), i18n:cloud-group \(apps\/mercurypitch\/src\/shell\/settings\/cloud-group\.cloud\.messages\.ts\)\. /u,
    )
  })

  it("pass in the repository today, First note's Cloud messages filed under Cloud's switch", () => {
    const surfaces = cloudSurfaces(REPO)

    expect(surfaces).toEqual([
      {
        file: 'src/features/first-note/first-note-songs.cloud.messages.ts',
        id: 'i18n:first-note-songs-cloud',
      },
    ])
    expect(
      cloudCopyCheck({ surfaces, pieces: markersBySwitch(KARAOKE_STAGE_2) }),
    ).toEqual({
      ok: true,
      label:
        "Cloud's messages are filed under KARAOKE_IMPORT in KARAOKE_STAGE_2 (1 surface in *.cloud.messages.ts)",
      fix: '',
    })
  })
})
