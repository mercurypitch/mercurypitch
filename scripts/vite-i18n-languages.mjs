// ============================================================
// The languages a build carries, and the plugin that leaves the rest out
// ============================================================
//
// Each build names the languages it offers in one define,
// `__SHIPPED_LOCALES__`, which src/lib/i18n/locale.ts reads: English, each
// language whose translation is complete and reviewed, and in a test build
// the languages being translated and the pseudo-language. The native build
// takes its list from the LOCALES row of apps/mercurypitch/store-contents.mjs;
// the web's is below.
//
// A translation is a catalog file beside its surface,
// `<surface>.messages.<lang>.ts`, which the surface loads through a dynamic
// import. Both Vite configs use the two pieces here:
//
//   i18nLanguages()  a catalog in a language the build does not offer loads
//                    as an empty module, so the bundle carries not one word
//                    of it. It reads the build's own `__SHIPPED_LOCALES__`,
//                    so a config that overrides the define (the store shots)
//                    leaves out what it names.
//   i18nChunk(id)    for `manualChunks`: every catalog of one language in one
//                    chunk, `i18n-<lang>`, so loading the language once
//                    registers every catalog it has, those of rooms not
//                    opened yet among them. Every other module is left where
//                    the config's own rules put it.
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

/** The web build's languages: English alone until the web is translated. */
export const WEB_LOCALES = Object.freeze(['en'])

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
 * it, so a build that offers English alone carries none of them: the web,
 * and the store binary until a translation joins the store column.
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
      `This build defines no __SHIPPED_LOCALES__ as a JSON list of languages (it has ${JSON.stringify(written)}). Both Vite configs define it: the native one from the LOCALES row of apps/mercurypitch/store-contents.mjs, the web's from WEB_LOCALES in scripts/vite-i18n-languages.mjs.`,
    )
  }
  return parsed
}

/**
 * Leave out of the build every catalog in a language it does not offer:
 * such a catalog loads as `export const MESSAGES = undefined`, so its
 * surface reads English there, and its words are in no chunk.
 *
 * @returns {import('vite').Plugin}
 */
export function i18nLanguages() {
  let shipped = []
  return {
    name: 'mercurypitch:i18n-languages',
    enforce: 'pre',
    configResolved(config) {
      shipped = definedLocales(config.define)
    },
    load(id) {
      const language = catalogLanguage(id)
      if (language === undefined || shipped.includes(language)) return null
      return EMPTY_CATALOG
    },
  }
}
