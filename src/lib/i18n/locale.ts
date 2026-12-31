// ============================================================
// App locale: the languages the app is planned in, ships in, and is showing
// ============================================================
//
// English is the source text and the fallback. A language is offered only
// once its translation is complete, and a device set to one the build does
// not offer gets English. Each build names its own languages
// (`__SHIPPED_LOCALES__`).
//
// `appLocale` is a module-level signal, not a Solid context, because most of
// the app's copy is built by plain functions (`placeLine()`,
// `durationInWords()`) that no component owns. Everything in this folder
// reads it at call time, so a line computed inside a memo or in JSX follows
// the language with no extra code.
//
// This folder imports no store (the `lib-no-stores` rule). The singer's
// stored choice lives in src/stores/locale-store.ts, which writes the result
// here through `setAppLocale`.

import { createSignal } from 'solid-js'

/** Every language the app is planned in. English first: it is the source. */
export const PLANNED_LOCALES = ['en', 'es', 'de', 'fr', 'it', 'hr'] as const

export type PlannedLocale = (typeof PLANNED_LOCALES)[number]

/** A language that has a translation: every planned one but English. */
export type TranslationLocale = Exclude<PlannedLocale, 'en'>

/**
 * The pseudo-language: English with accents, padding and brackets, built on
 * every read (pseudo.ts). A test build shows it to find copy that was never
 * moved and layouts a longer language breaks. No file holds it, no device
 * language resolves to it, and a store build cannot show it.
 */
export const PSEUDO_LOCALE = 'en-XA'

export type Locale = PlannedLocale | typeof PSEUDO_LOCALE

/** Each Vite config defines it; a unit test does not (`typeof` below). */
declare const __SHIPPED_LOCALES__: readonly Locale[] | undefined

/**
 * The languages this build offers, from the build constant
 * `__SHIPPED_LOCALES__`: a native build's from the LOCALES row of
 * apps/mercurypitch/store-contents.mjs (English and each language whose
 * translation is complete and reviewed in the store column; the languages
 * being translated and the pseudo-language besides in a test build), the
 * web's every language that one of its pages offers (page-languages.ts; what
 * the page at hand offers is `pageLocales` in page-language.ts). English
 * alone under a unit test, where no build constant is defined, so every
 * suite sees English.
 */
export const SHIPPED_LOCALES: readonly Locale[] =
  typeof __SHIPPED_LOCALES__ === 'undefined' ? ['en'] : __SHIPPED_LOCALES__

/** Each Vite config defines it; a unit test does not (`typeof` below). */
declare const __COMPLETE_LOCALES__: readonly Locale[] | undefined

/**
 * The languages of this build that are complete, from the build constant
 * `__COMPLETE_LOCALES__`: the store column of the LOCALES row in every
 * native build, every language the web offers on the web. A device that
 * follows its own language ("Match this phone") gets one of these or
 * English, so a test build's language still being translated is shown only
 * to someone who chose it. English alone under a unit test.
 */
export const COMPLETE_LOCALES: readonly Locale[] =
  typeof __COMPLETE_LOCALES__ === 'undefined' ? ['en'] : __COMPLETE_LOCALES__

/** Each Vite config defines it; a unit test does not (`typeof` below). */
declare const __LANGUAGE_CHOICE__: boolean | undefined

/**
 * Whether this build offers a choice of language: more than one besides the
 * pseudo-language, from the same list as `SHIPPED_LOCALES`
 * (scripts/vite-i18n-languages.mjs `offersLanguageChoice`). A build
 * constant, so it folds: the Language screen, its Settings row and its push
 * are reached only behind it, and a build that offers English alone carries
 * none of them, as the website does while every page of it is English alone.
 * False under a unit test; a suite that needs the screen mocks this module.
 */
export const LANGUAGE_CHOICE: boolean =
  typeof __LANGUAGE_CHOICE__ !== 'undefined' && __LANGUAGE_CHOICE__

/** Each language under its own name, as a language picker lists it. */
export const LANGUAGE_NAMES: Readonly<Record<PlannedLocale, string>> = {
  en: 'English',
  es: 'Español',
  de: 'Deutsch',
  fr: 'Français',
  it: 'Italiano',
  hr: 'Hrvatski',
}

const [locale, setLocale] = createSignal<Locale>('en')

/** The language the app is showing. A signal: reading it tracks. */
export const appLocale = locale

/**
 * Show a language. For this folder and src/stores/locale-store.ts only: the
 * app changes language through the store, which checks what this build
 * ships. It does not load the language's catalogs (`loadLocale` in copy.ts).
 */
export function setAppLocale(next: Locale): void {
  setLocale(next)
}

/**
 * The language a device gets: the first of its preferred tags whose language
 * is in `shipped`, else English. `es-MX` gives `es` where Spanish ships, and
 * `pt-BR` gives `en`. Tags are BCP 47 (`navigator.languages`, or the native
 * device's language tag); case and the separator do not matter.
 */
export function resolveLocale(
  tags: readonly string[],
  shipped: readonly Locale[] = SHIPPED_LOCALES,
): Locale {
  for (const tag of tags) {
    const language = tag.trim().toLowerCase().split(/[-_]/u)[0]
    const match = shipped.find((candidate) => candidate === language)
    if (match !== undefined) return match
  }
  return 'en'
}

/**
 * The tag `Intl` formats and counts with for a language. The
 * pseudo-language is English underneath, so it formats as English.
 */
export function intlTag(of: Locale): PlannedLocale {
  return of === PSEUDO_LOCALE ? 'en' : of
}
