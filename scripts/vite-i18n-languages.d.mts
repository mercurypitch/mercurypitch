// Types for vite-i18n-languages.mjs, which both Vite configs and the
// language layer's tests import.

import type { Plugin } from 'vite'
import type { TranslationLocale } from '../src/lib/i18n/locale'

/** Every language a catalog is written in: the planned languages but English. */
export declare const CATALOG_LANGUAGES: readonly TranslationLocale[]

/** What a catalog in a language the build does not offer loads as. */
export declare const EMPTY_CATALOG: string

/** The pseudo-language's tag. */
export declare const PSEUDO_TAG: string

/** Whether a build offers more than one language besides the pseudo-language. */
export declare function offersLanguageChoice(
  locales: readonly string[],
): boolean

/** The language of a catalog, read from its module id, or undefined. */
export declare function catalogLanguage(id: string): string | undefined

/** The chunk a catalog goes in, `i18n-<lang>`, or undefined for any other module. */
export declare function i18nChunk(id: string): string | undefined

/** The languages a config's define names in `__SHIPPED_LOCALES__`. */
export declare function definedLocales(
  define: Record<string, unknown> | undefined,
): string[]

/** Leave out of the build every catalog in a language it does not offer. */
export declare function i18nLanguages(options?: {
  /** False for a build that loads its catalogs by page (tools/page-words.ts). */
  ownLoaders?: boolean
}): Plugin
