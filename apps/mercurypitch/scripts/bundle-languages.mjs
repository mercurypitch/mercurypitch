// LANGUAGES, for assert-bundle.mjs: the languages a bundle carries, held to
// the languages its build offers, and Cloud's messages held to Cloud's
// switch.
//
// Every surface's id is its own bundle marker (src/lib/i18n/copy.ts):
// `i18n:<name>` is in a bundle wherever the surface is, `i18n:<name>.<lang>`
// wherever its catalog in a language is, and `i18n:pseudo` wherever the
// pseudo-language can be shown (src/lib/i18n/pseudo.ts). So the strings a
// bundle's chunks carry say which surfaces it has, and in which languages:
//
//   - every surface has its catalog in each language of the store column
//     (store-contents.mjs LOCALES), which ships to singers;
//   - a language the build offers besides, being translated in a test
//     build, may have gaps, and they are listed;
//   - no catalog is in a language the build does not offer
//     (scripts/vite-i18n-languages.mjs leaves those out), and none is
//     without its surface: a catalog loads only through its surface's
//     loaders, so one whose surface a build left out came in another way;
//   - the pseudo-language is in a build exactly when it offers it: a test
//     build with the Developer screen, never the store binary.
//
// And the Language screen, its Settings row and its words are in a build
// exactly when it offers a choice of language (`LANGUAGE_CHOICE`), the
// words also beside the Developer screen's preview: a build that offers
// English alone and has no Developer screen, the store binary today,
// carries none of them, nor the pseudo-language row's words
// (languageScreenChecks).
//
// And Cloud's messages, in a `<surface>.cloud.messages.ts` module, are filed
// under KARAOKE_IMPORT in KARAOKE_STAGE_2, so the STAGE 2 and CLOUD OFF
// checks prove each one, in every language, gone from a build without
// Cloud.

import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { offersLanguageChoice } from '../../../scripts/vite-i18n-languages.mjs'
import { PSEUDO_LOCALE } from '../store-contents.mjs'

/** The pseudo-language's bundle marker (src/lib/i18n/pseudo.ts). */
export const PSEUDO_MARKER = 'i18n:pseudo'

/** A surface's marker, or a catalog's: `i18n:<name>` or `i18n:<name>.<lang>`. */
const MARKER = /^i18n:([a-z0-9][a-z0-9-]*)(?:\.([a-z]{2}))?$/u

/**
 * The surfaces, catalogs and pseudo-language a bundle's strings name.
 *
 * @param {Iterable<{ file: string, literal: string }>} literals every string
 *   of every chunk (assert-bundle.mjs)
 * @returns {{ surfaces: string[], catalogs: Map<string, Map<string, string>>,
 *   pseudo: string[] }} `catalogs` maps a language to each surface that has
 *   a catalog in it, and the file that carries the catalog; `pseudo` lists
 *   the files that carry the pseudo-language
 */
export function bundleMarkers(literals) {
  const surfaces = new Set()
  const catalogs = new Map()
  const pseudo = new Set()
  for (const { file, literal } of literals) {
    if (literal === PSEUDO_MARKER) {
      pseudo.add(file)
      continue
    }
    const match = MARKER.exec(literal)
    if (match === null) continue
    const [, name, language] = match
    if (language === undefined) {
      surfaces.add(`i18n:${name}`)
      continue
    }
    if (!catalogs.has(language)) catalogs.set(language, new Map())
    catalogs.get(language).set(`i18n:${name}`, file)
  }
  return { surfaces: [...surfaces].sort(), catalogs, pseudo: [...pseudo] }
}

/** Up to eight items, then how many more. */
function some(items) {
  const shown = items.slice(0, 8).join(', ')
  return items.length > 8 ? `${shown} (+${items.length - 8} more)` : shown
}

/** The surfaces without a catalog in a language. */
function gapsIn(markers, language) {
  const has = markers.catalogs.get(language) ?? new Map()
  return markers.surfaces.filter((surface) => !has.has(surface))
}

/** `n surfaces`, or `1 surface`. */
function surfaces(n) {
  return `${n} ${n === 1 ? 'surface' : 'surfaces'}`
}

/** One check per translated language the build offers. */
function completeChecks({ root, build, languages, storeLanguages, markers }) {
  const count = markers.surfaces.length
  const translated = languages.filter(
    (language) => language !== 'en' && language !== PSEUDO_LOCALE,
  )
  return translated.map((language) => {
    const gaps = gapsIn(markers, language)
    if (!storeLanguages.includes(language)) {
      return {
        ok: true,
        label: `${root}: ${build} offers ${language}, being translated: a catalog for ${count - gaps.length} of its ${surfaces(count)}${gaps.length === 0 ? '' : `, not yet for ${some(gaps)}`}`,
        fix: '',
      }
    }
    return gaps.length === 0
      ? {
          ok: true,
          label: `${root}: ${build} has its ${language} catalog for each of its ${surfaces(count)}, as the store ships ${language}`,
          fix: '',
        }
      : {
          ok: false,
          label: `${root}: ${build} is missing ${language} catalogs, and the store ships ${language}`,
          fix: `No ${language} catalog for ${some(gaps)}. A language in the store column of LOCALES (apps/mercurypitch/store-contents.mjs) ships to singers, so each surface a bundle carries needs its catalog there: add <surface>.messages.${language}.ts and its loader in the surface's defineCopy, or keep ${language} out of the store column until every surface has one.`,
        }
  })
}

/** No catalog in a language the build does not offer. */
function strayCheck({ root, build, languages, markers }) {
  const stray = [...markers.catalogs.entries()]
    .filter(([language]) => !languages.includes(language))
    .flatMap(([language, surfaces]) =>
      [...surfaces.entries()].map(
        ([surface, file]) => `${surface}.${language} in ${file}`,
      ),
    )
  return stray.length === 0
    ? {
        ok: true,
        label: `${root}: ${build} carries no catalog in a language it does not offer (it offers ${languages.join(', ')})`,
        fix: '',
      }
    : {
        ok: false,
        label: `${root}: ${build} carries catalogs in a language it does not offer`,
        fix: `Found ${some(stray)}. The build offers ${languages.join(', ')} (__SHIPPED_LOCALES__, from the LOCALES row of apps/mercurypitch/store-contents.mjs), and scripts/vite-i18n-languages.mjs loads a catalog in any other language as an empty module: check that the config still uses i18nLanguages(), and that the catalog's file is named <surface>.messages.<lang>.ts.`,
      }
}

/** No catalog without its surface. */
function orphanCheck({ root, build, markers }) {
  const carried = new Set(markers.surfaces)
  const orphans = [...markers.catalogs.entries()].flatMap(
    ([language, catalogs]) =>
      [...catalogs.entries()]
        .filter(([surface]) => !carried.has(surface))
        .map(([surface, file]) => `${surface}.${language} in ${file}`),
  )
  return orphans.length === 0
    ? {
        ok: true,
        label: `${root}: ${build} carries each catalog with its surface`,
        fix: '',
      }
    : {
        ok: false,
        label: `${root}: ${build} carries catalogs without their surface`,
        fix: `Found ${some(orphans)}. A catalog loads only through the loaders its surface's defineCopy names, so it leaves a build with its surface: one Cloud's switch folds away takes every language with it. Something imports this catalog another way: import a <surface>.messages.<lang>.ts module only from those loaders.`,
      }
}

/** The pseudo-language in the bundle exactly when the build offers it. */
function pseudoCheck({ root, build, languages, markers }) {
  const offered = languages.includes(PSEUDO_LOCALE)
  const carried = markers.pseudo.length > 0
  if (offered && !carried && markers.surfaces.length === 0) {
    return {
      ok: true,
      label: `${root}: ${build} offers the pseudo-language, and carries no surface to show it on`,
      fix: '',
    }
  }
  if (offered === carried) {
    return {
      ok: true,
      label: offered
        ? `${root}: ${build} can show the pseudo-language, which it offers beside the Developer screen`
        : `${root}: ${build} cannot show the pseudo-language, as its languages say`,
      fix: '',
    }
  }
  return offered
    ? {
        ok: false,
        label: `${root}: ${build} offers the pseudo-language and cannot show it`,
        fix: `No chunk carries ${PSEUDO_MARKER} (src/lib/i18n/pseudo.ts), so a Developer screen preview would show plain English. src/lib/i18n/copy.ts reaches the pseudo-language behind VITE_PORTABLE_CONSOLE: check that the build compiles it in as it does the console, and that pseudo.ts still keeps its marker.`,
      }
    : {
        ok: false,
        label: `${root}: ${build} carries the pseudo-language, which it does not offer`,
        fix: `Found ${PSEUDO_MARKER} in ${some(markers.pseudo)}. The pseudo-language is a test build's, beside the Developer screen: src/lib/i18n/copy.ts reaches it only behind VITE_PORTABLE_CONSOLE, which vite.config.ts compiles out of a store binary. Something else reaches src/lib/i18n/pseudo.ts.`,
      }
}

/**
 * LANGUAGES for one bundle root.
 *
 * @param {{ root: string, contents: string, languages: readonly string[],
 *   storeLanguages: readonly string[],
 *   literals: () => Iterable<{ file: string, literal: string }> }} build
 *   `languages` are what the build offers (store-contents.mjs
 *   `shippedLocales`), `storeLanguages` the store column, `literals` every
 *   string of every chunk
 * @returns {{ ok: boolean, label: string, fix: string }[]}
 */
export function languagesChecks({
  root,
  contents,
  languages,
  storeLanguages,
  literals,
}) {
  const build = contents === 'store' ? 'the store build' : 'this build'
  const markers = bundleMarkers(literals())
  const context = { root, build, languages, storeLanguages, markers }
  return [
    ...completeChecks(context),
    strayCheck(context),
    orphanCheck(context),
    pseudoCheck(context),
  ]
}

// ── The Language screen and the pseudo-language's row ───────

/** The Language screen's messages (language.messages.ts), by their id. */
export const LANGUAGE_SCREEN_MARKER = 'i18n:language'

/** The pseudo-language's row (pseudo-row.messages.ts), by its id. */
export const PSEUDO_ROW_MARKER = 'i18n:pseudo-row'

/** The element only the Language screen draws (LanguageScreen.tsx). */
export const LANGUAGE_SCREEN_ID = 'language-screen'

/** Where each surface keeps its English, from the repository's root. */
export const LANGUAGE_SCREEN_SOURCES = Object.freeze({
  language: 'apps/mercurypitch/src/shell/settings/language.messages.ts',
  pseudoRow: 'apps/mercurypitch/src/shell/settings/pseudo-row.messages.ts',
})

const PLAIN_MESSAGE = /^\s*\w+:\s*(['"])((?:\\.|(?!\1).)*)\1,?\s*$/gmu

/**
 * The phrases of a messages module, read from its source: each plain
 * message of more than one word. A one-word message ("Language") is not its
 * surface's alone, and the surface's id stands for it.
 *
 * @param {string} source the module's text
 * @returns {string[]}
 */
export function surfacePhrases(source) {
  return [...source.matchAll(PLAIN_MESSAGE)]
    .map((match) => match[2])
    .filter((message) => /[\s-]/u.test(message))
}

/**
 * The Language screen's phrases and the pseudo-language row's, read from
 * their modules.
 *
 * @param {string} repo the repository's root
 * @returns {{ language: string[], pseudoRow: string[] }}
 */
export function languageScreenPhrases(repo) {
  const read = (file) => surfacePhrases(readFileSync(join(repo, file), 'utf8'))
  return {
    language: read(LANGUAGE_SCREEN_SOURCES.language),
    pseudoRow: read(LANGUAGE_SCREEN_SOURCES.pseudoRow),
  }
}

/** Each of `phrases` a string carries, with its file. */
function phrasesIn(literals, phrases) {
  return literals.flatMap(({ file, literal }) =>
    phrases
      .filter((phrase) => literal.includes(phrase))
      .map((phrase) => `"${phrase}" in ${file}`),
  )
}

/** A passing check. */
const pass = (label) => ({ ok: true, label, fix: '' })

/**
 * The Language screen in a bundle exactly when its build offers a choice of
 * language, and its words with it or with the Developer screen's preview,
 * which lists the same rows. A build that offers English alone and has no
 * Developer screen, the store binary until a translation joins the store
 * column, carries none of it.
 */
function languageScreenCheck({ root, build, languages, strings, phrases }) {
  const choice = offersLanguageChoice(languages)
  const preview = languages.includes(PSEUDO_LOCALE)
  const screen = strings
    .filter(({ literal }) => literal.includes(LANGUAGE_SCREEN_ID))
    .map(({ file }) => `${LANGUAGE_SCREEN_ID} in ${file}`)
  const words = strings
    .filter(({ literal }) => literal === LANGUAGE_SCREEN_MARKER)
    .map(({ file }) => `${LANGUAGE_SCREEN_MARKER} in ${file}`)
  if (choice) {
    const missing = [
      ...(screen.length === 0 ? [LANGUAGE_SCREEN_ID] : []),
      ...(words.length === 0 ? [LANGUAGE_SCREEN_MARKER] : []),
    ]
    return missing.length === 0
      ? pass(
          `${root}: ${build} carries the Language screen, as it offers a choice of language (${languages.join(', ')})`,
        )
      : {
          ok: false,
          label: `${root}: ${build} offers a choice of language and carries no Language screen`,
          fix: `No chunk carries ${missing.join(' or ')}. Settings opens the screen behind LANGUAGE_CHOICE (src/lib/i18n/locale.ts), which each Vite config compiles in from offersLanguageChoice() (scripts/vite-i18n-languages.mjs): check that this build defines __LANGUAGE_CHOICE__ from its own languages.`,
        }
  }
  const found = [
    ...screen,
    ...(preview ? [] : [...words, ...phrasesIn(strings, phrases)]),
  ]
  if (found.length === 0) {
    return pass(
      preview
        ? `${root}: ${build} offers English alone: no Language screen, and its words only for the Developer screen's preview`
        : `${root}: ${build} offers English alone and carries none of the Language screen: no screen, no row, not one of its words`,
    )
  }
  return {
    ok: false,
    label: `${root}: ${build} offers English alone and carries the Language screen`,
    fix: `Found ${some(found)}. A build with one language has nothing to choose: ShellScreens.tsx, SettingsScreen.tsx and run-shell-store.ts reach the screen and its row only behind LANGUAGE_CHOICE (src/lib/i18n/locale.ts), which folds to false here, and the Developer screen's preview is the only other way to its words. Something else reaches LanguageScreen.tsx or language.messages.ts.`,
  }
}

/**
 * The pseudo-language's own words in a bundle exactly when the build offers
 * the pseudo-language, beside the Developer screen.
 */
function pseudoRowCheck({ root, build, languages, strings, phrases }) {
  const offered = languages.includes(PSEUDO_LOCALE)
  const words = strings
    .filter(({ literal }) => literal === PSEUDO_ROW_MARKER)
    .map(({ file }) => `${PSEUDO_ROW_MARKER} in ${file}`)
  if (offered) {
    return words.length > 0
      ? pass(
          `${root}: ${build} names the pseudo-language on its rows, beside the Developer screen`,
        )
      : {
          ok: false,
          label: `${root}: ${build} offers the pseudo-language and has no name for it`,
          fix: `No chunk carries ${PSEUDO_ROW_MARKER} (pseudo-row.messages.ts), so the Developer screen's preview would call the pseudo-language English. language-choices.ts reaches its name behind VITE_PORTABLE_CONSOLE: check that the build compiles it in as it does the console.`,
        }
  }
  const found = [...words, ...phrasesIn(strings, phrases)]
  return found.length === 0
    ? pass(`${root}: ${build} carries none of the pseudo-language's words`)
    : {
        ok: false,
        label: `${root}: ${build} carries the pseudo-language's words, which it does not offer`,
        fix: `Found ${some(found)}. The pseudo-language is a test build's, beside the Developer screen: language-choices.ts and LanguageScreen.tsx reach pseudo-row.messages.ts only behind VITE_PORTABLE_CONSOLE, which vite.config.ts compiles out of a store binary. Something else reaches it.`,
      }
}

/**
 * The Language screen and the pseudo-language's row for one bundle root:
 * folded out of a build that offers English alone, as LANGUAGE_CHOICE and
 * the Developer screen's constant fold them.
 *
 * @param {{ root: string, contents: string, languages: readonly string[],
 *   literals: () => Iterable<{ file: string, literal: string }>,
 *   phrases: { language: readonly string[], pseudoRow: readonly string[] } }} build
 *   `languages` are what the build offers, `literals` every string of every
 *   chunk, `phrases` what `languageScreenPhrases` read
 * @returns {{ ok: boolean, label: string, fix: string }[]}
 */
export function languageScreenChecks({
  root,
  contents,
  languages,
  literals,
  phrases,
}) {
  const build = contents === 'store' ? 'the store build' : 'this build'
  const strings = [...literals()]
  return [
    languageScreenCheck({
      root,
      build,
      languages,
      strings,
      phrases: phrases.language,
    }),
    pseudoRowCheck({
      root,
      build,
      languages,
      strings,
      phrases: phrases.pseudoRow,
    }),
  ]
}

// ── Cloud's messages ────────────────────────────────────────

const CLOUD_MODULE = /\.cloud\.messages\.ts$/u
const DEFINED_ID = /defineCopy\(\s*['"`](i18n:[a-z0-9][a-z0-9-]*)['"`]/gu

/**
 * Every Cloud messages module under the given source roots, with the ids it
 * defines, read from the source text.
 *
 * @param {string} repo the repository's root
 * @param {readonly string[]} roots source folders, from the root
 * @returns {{ file: string, id: string }[]}
 */
export function cloudSurfaces(repo, roots = ['src', 'apps/mercurypitch/src']) {
  return roots.flatMap((root) =>
    readdirSync(join(repo, root), { recursive: true, encoding: 'utf8' })
      .filter((name) => CLOUD_MODULE.test(name))
      .sort()
      .flatMap((name) => {
        const file = relative(repo, join(repo, root, name)).replace(/\\/gu, '/')
        const source = readFileSync(join(repo, file), 'utf8')
        return [...source.matchAll(DEFINED_ID)].map((match) => ({
          file,
          id: match[1],
        }))
      }),
  )
}

/**
 * Each Cloud surface filed under a heading of KARAOKE_STAGE_2 that names
 * KARAOKE_IMPORT, so the STAGE 2 and CLOUD OFF checks hold it, with every
 * catalog it loads, to Cloud's switch. One an iOS build folds away is filed
 * in KARAOKE_STAGE_2_ANDROID, whose heading names the same switch.
 *
 * @param {{ surfaces: { file: string, id: string }[],
 *   pieces: { needle: string | RegExp,
 *     carriedWith: { all?: string[], any?: string[] } }[] }} cloud
 *   `pieces` is `markersBySwitch` of the two lists together
 * @returns {{ ok: boolean, label: string, fix: string }}
 */
export function cloudCopyCheck({ surfaces, pieces }) {
  const filed = new Set(
    pieces
      .filter(({ carriedWith }) =>
        (carriedWith.all ?? []).includes('KARAOKE_IMPORT'),
      )
      .map(({ needle }) => needle),
  )
  const loose = surfaces.filter(({ id }) => !filed.has(id))
  const count = `${surfaces.length} ${surfaces.length === 1 ? 'surface' : 'surfaces'}`
  return loose.length === 0
    ? {
        ok: true,
        label: `Cloud's messages are filed under KARAOKE_IMPORT in KARAOKE_STAGE_2 (${count} in *.cloud.messages.ts)`,
        fix: '',
      }
    : {
        ok: false,
        label:
          "Cloud's messages are not all filed under KARAOKE_IMPORT in KARAOKE_STAGE_2",
        fix: `Not filed: ${loose.map(({ file, id }) => `${id} (${file})`).join(', ')}. Add each as ['<id>', "<what it says>"] under carriedWith('KARAOKE_IMPORT') in KARAOKE_STAGE_2 (apps/mercurypitch/scripts/assert-bundle.mjs), or in KARAOKE_STAGE_2_ANDROID there if an iOS build folds it away: STAGE 2 and CLOUD OFF then hold the surface, and its catalogs in every language, to Cloud's switch.`,
      }
}
