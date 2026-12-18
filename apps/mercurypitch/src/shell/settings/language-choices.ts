// ============================================================
// The languages a person can choose, as the Language screen lists them
// ============================================================
//
// One list for the Language screen in Settings and the Developer screen's
// Language preview: "Match this phone" first, then each language the build
// offers, each in its own words (LANGUAGE_NAMES, which is data and is
// never translated). A language a test build offers before its translation
// is complete says so on its row. The pseudo-language is no language to
// offer: only the Developer screen has it.
//
// Settings has the row only where there is a choice to make: a build that
// offers more than one language besides the pseudo-language. The store
// column offers English alone, so a store build has no row.

import { deviceNoun } from '@/lib/device-noun'
import type { Locale } from '@/lib/i18n/locale'
import { COMPLETE_LOCALES, LANGUAGE_NAMES, PSEUDO_LOCALE, SHIPPED_LOCALES, } from '@/lib/i18n/locale'
import type { LanguageChoice } from '@/stores/locale-store'
import { LANGUAGE } from './language.messages'

/** One row: the choice it makes, and its words. */
export interface LanguageRow {
  id: LanguageChoice
  label: string
  sub?: string
}

/** The languages this build offers a person: every one but the pseudo-language. */
export function offeredLanguages(
  shipped: readonly Locale[] = SHIPPED_LOCALES,
): Locale[] {
  return shipped.filter((locale) => locale !== PSEUDO_LOCALE)
}

/** Whether Settings has a Language row: more than one language to choose. */
export function languageRowShown(
  shipped: readonly Locale[] = SHIPPED_LOCALES,
): boolean {
  return offeredLanguages(shipped).length > 1
}

/** A language as a row names it: in its own words, or what it is. */
export function languageName(locale: Locale): string {
  return locale === PSEUDO_LOCALE ? LANGUAGE.pseudo : LANGUAGE_NAMES[locale]
}

/** "Match this phone (English)", for the device in hand. */
export function matchLabel(phone: Locale): string {
  const language = languageName(phone)
  switch (deviceNoun()) {
    case 'iPad':
      return LANGUAGE.matchIPad({ language })
    case 'tablet':
      return LANGUAGE.matchTablet({ language })
    case 'phone':
      return LANGUAGE.matchPhone({ language })
  }
}

/**
 * "Match this phone" and each language the build offers, the ones still
 * being translated marked so.
 *
 * @param phone the language "Match this phone" shows (app-language.ts
 *   `phoneLocale`)
 * @param shipped the languages this build offers
 * @param complete those of them that are complete
 */
export function languageRows(
  phone: Locale,
  shipped: readonly Locale[] = SHIPPED_LOCALES,
  complete: readonly Locale[] = COMPLETE_LOCALES,
): LanguageRow[] {
  return [
    { id: 'device', label: matchLabel(phone) },
    ...offeredLanguages(shipped).map((locale) => ({
      id: locale,
      label: languageName(locale),
      sub: complete.includes(locale) ? undefined : LANGUAGE.inProgress,
    })),
  ]
}
