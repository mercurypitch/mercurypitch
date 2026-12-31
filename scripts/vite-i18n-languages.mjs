// ============================================================
// The languages a build carries, and the plugin that leaves the rest out
// ============================================================
//
// Each build names the languages it offers in one define,
// `__SHIPPED_LOCALES__`, which src/lib/i18n/locale.ts reads: English, each
// language whose translation is complete and reviewed, and in a test build
// the languages being translated and the pseudo-language. The native build
// takes its list from the LOCALES row of apps/mercurypitch/store-contents.mjs;
// the web's are what its pages offer (src/lib/i18n/page-languages.ts).
//
// A translation is a catalog file beside its surface,
// `<surface>.messages.<lang>.ts`, which the surface loads through a dynamic
// import. Both Vite configs use the two pieces here:
//
//   i18nLanguages()  a surface asks a build for no catalog in a language the
//                    build does not offer: the loader is taken out, so the
//                    bundle carries not one word of it, nor the way to it. A
//                    catalog reached any other way, and every one under the
//                    dev server, loads as an empty module. It reads the
//                    build's own `__SHIPPED_LOCALES__`, so a config that
//                    overrides the define (the store shots) leaves out what
//                    it names.
//   i18nChunk(id)    for `manualChunks`: every catalog of one language in one
//                    chunk, `i18n-<lang>`, so loading the language once
//                    registers every catalog it has, those of rooms not
//                    opened yet among them. Every other module is left where
//                    the config's own rules put it. The web cuts a language
//                    by page before it asks this (tools/page-words.ts).
//
// A language chunk must hold its catalogs and nothing else. Rollup files
// every static dependency of a named module that has no name of its own
// into that module's chunk, so the language layer a catalog imports
// (src/lib/i18n) would move into the first language chunk to reach it, and
// the entry would then import that chunk statically: every launch would
// load the language. The native config sets `onlyExplicitManualChunks`; the
// web config, whose other rules rely on Rollup's default, names the layer
// into a chunk of its own. assert-first-paint-budgets.mjs fails a page that
// loads a catalog before its first frame.
//
// A loader stands beside its surface's English, in the first paint of every
// page that draws the surface: sixty bytes a surface for each language, which
// a page in English alone paid with nothing to load. A page of the website
// has its words loaded for it, in files of its own, so the web's build leaves
// the loaders of every language out (`ownLoaders`).
//
// The plugin leaves one more thing out of a build: a surface's length limits
// (`{ budgets: BUDGETS }`), which `checkCatalogs` reads in the tests and
// nothing reads in the app. Without a reader the table goes too. All of them
// together were 15 kB, and some of it stood in a page's first paint.

/**
 * Every language a catalog is written in: the app's planned languages but
 * English (PLANNED_LOCALES in src/lib/i18n/locale.ts, which a test holds
 * this to).
 */
export const CATALOG_LANGUAGES = Object.freeze(['es', 'de', 'fr', 'it', 'hr'])

const CATALOG = new RegExp(
  `\\.messages\\.(${CATALOG_LANGUAGES.join('|')})\\.ts$`,
  'u',
)

/** What a catalog in a language the build does not offer loads as. */
export const EMPTY_CATALOG = 'export const MESSAGES = undefined\n'

/** A surface's own messages, in English: `<surface>.messages.ts`. */
const ENGLISH = /\.messages\.ts$/u

/** How a surface hands `defineCopy` its length limits: its table, or one written there. */
const LIMITS = /\{\s*budgets:\s*(?:BUDGETS|\{[^{}]*\}),?\s*\}/gu

/** How a surface names a language's loader: `es: () => import('./league.messages.es'),`. */
const LOADERS = new RegExp(
  `\\b(${CATALOG_LANGUAGES.join('|')}):\\s*\\(\\)\\s*=>\\s*import\\(\\s*'[^'\\n]+\\.messages\\.\\1',?\\s*\\)(?:,|(?=\\s*\\}))`,
  'gu',
)

/** A catalog's file, by its language, however a line names it. */
const CATALOG_NAMED = new RegExp(
  `\\.messages\\.(${CATALOG_LANGUAGES.join('|')})\\b`,
  'gu',
)

/** A line that is a comment, or inside one. */
const COMMENT = /^\s*(?:\*|\/[/*])/u

/** A line of code that still names the limits, comments left out. */
const LIMITS_LEFT = /^(?!\s*(?:\*|\/[/*])).*\bbudgets\b/mu

/**
 * The pseudo-language's tag (PSEUDO_LOCALE in src/lib/i18n/locale.ts, which
 * a test holds this to). Only the Developer screen offers it.
 */
export const PSEUDO_TAG = 'en-XA'

/**
 * Whether a build offers a choice of language: more than one besides the
 * pseudo-language. Each config compiles the answer in as
 * `__LANGUAGE_CHOICE__` (src/lib/i18n/locale.ts `LANGUAGE_CHOICE`), and the
 * Language screen, its Settings row and its push are reached only behind
 * it, so a build that offers English alone carries none of them: the web
 * while every page of it is English alone, and the store binary until a
 * translation joins the store column.
 *
 * @param {readonly string[]} locales the languages the build offers, as
 *   its `__SHIPPED_LOCALES__` names them
 * @returns {boolean}
 */
export function offersLanguageChoice(locales) {
  return locales.filter((locale) => locale !== PSEUDO_TAG).length > 1
}

/**
 * The language of a catalog, read from its module id
 * (`league.messages.es.ts`, `cloud-offer.cloud.messages.es.ts`), or
 * undefined for any other module. A query and Windows separators are
 * ignored.
 *
 * @param {string} id
 * @returns {string | undefined}
 */
export function catalogLanguage(id) {
  const path = id.replace(/\?.*$/u, '').replace(/\\/gu, '/')
  return CATALOG.exec(path)?.[1]
}

/**
 * The chunk a catalog goes in, `i18n-<lang>`, or undefined for any other
 * module, which `manualChunks` then leaves to the config's other rules.
 *
 * @param {string} id
 * @returns {string | undefined}
 */
export function i18nChunk(id) {
  const language = catalogLanguage(id)
  return language === undefined ? undefined : `i18n-${language}`
}

/**
 * A surface's messages without their length limits: the options `defineCopy`
 * takes are an empty object, as long as the one it replaces, so everything
 * after it keeps its place in the source map. The bundler then drops the
 * table, which nothing names any more.
 *
 * @param {string} code the text of a `<surface>.messages.ts`
 * @returns {string | undefined} undefined where the limits are handed over
 *   in a way this does not know, and would stay in the build unseen
 */
export function withoutLimits(code) {
  const without = code.replace(
    LIMITS,
    (options) => `{${options.slice(1, -1).replace(/\S/gu, ' ')}}`,
  )
  return LIMITS_LEFT.test(without) ? undefined : without
}

/**
 * A surface's messages without the loaders of the languages a build does not
 * offer, everything after them in its place, as `withoutLimits` leaves it.
 *
 * @param {string} code the text of a `<surface>.messages.ts`
 * @param {readonly string[]} shipped the languages the build offers
 * @returns {string | undefined} undefined where a loader is written in a way
 *   this does not know, and would stay in the build unseen
 */
export function withoutLoaders(code, shipped) {
  const without = code.replace(LOADERS, (loader, language) =>
    shipped.includes(language) ? loader : loader.replace(/\S/gu, ' '),
  )
  const named = without
    .split('\n')
    .filter((line) => !COMMENT.test(line))
    .flatMap((line) => [...line.matchAll(CATALOG_NAMED)])
  return named.every(([, language]) => shipped.includes(language))
    ? without
    : undefined
}

/**
 * The languages a config's define names in `__SHIPPED_LOCALES__`. A config
 * without it is refused: a build that does not say its languages would
 * leave every translation out, or none.
 *
 * @param {Record<string, unknown> | undefined} define
 * @returns {string[]}
 */
export function definedLocales(define) {
  const written = define?.__SHIPPED_LOCALES__
  const parsed = typeof written === 'string' ? JSON.parse(written) : undefined
  if (
    !Array.isArray(parsed) ||
    !parsed.every((language) => typeof language === 'string')
  ) {
    throw new Error(
      `This build defines no __SHIPPED_LOCALES__ as a JSON list of languages (it has ${JSON.stringify(written)}). Both Vite configs define it: the native one from the LOCALES row of apps/mercurypitch/store-contents.mjs, the web's from its pages (src/lib/i18n/page-languages.ts).`,
    )
  }
  return parsed
}

/**
 * Leave out of the build every catalog in a language it does not offer: its
 * surface names no loader for it, and a catalog reached another way loads as
 * `export const MESSAGES = undefined`, so the surface reads English there,
 * and its words are in no chunk. And leave out every surface's length
 * limits, which only the tests read: a dev server and the tests get the
 * module as it is written.
 *
 * @param {{ ownLoaders?: boolean }} [options] `ownLoaders: false` for a build
 *   that loads its catalogs by page and not by surface: no surface then names
 *   a loader, in any language
 * @returns {import('vite').Plugin}
 */
export function i18nLanguages({ ownLoaders = true } = {}) {
  let shipped = []
  let building = false
  return {
    name: 'mercurypitch:i18n-languages',
    enforce: 'pre',
    configResolved(config) {
      shipped = definedLocales(config.define)
      building = config.command === 'build'
    },
    load(id) {
      const language = catalogLanguage(id)
      if (language === undefined || shipped.includes(language)) return null
      return EMPTY_CATALOG
    },
    transform(code, id) {
      if (!building || !ENGLISH.test(id.replace(/\?.*$/u, ''))) return null
      const unlimited = withoutLimits(code)
      if (unlimited === undefined) {
        this.error(
          `${id} hands defineCopy its budgets in a way the build cannot leave out. Write them as { budgets: BUDGETS }, with the table above the call (scripts/vite-i18n-languages.mjs).`,
        )
      }
      const without = withoutLoaders(unlimited, ownLoaders ? shipped : [])
      if (without === undefined) {
        this.error(
          `${id} loads a catalog in a way the build cannot leave out. Write the loader as { es: () => import('./<surface>.messages.es') }, in the call to defineCopy (scripts/vite-i18n-languages.mjs).`,
        )
      }
      return without === code ? null : { code: without, map: null }
    },
  }
}
