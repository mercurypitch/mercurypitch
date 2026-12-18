// ============================================================
// Locale store: the language the singer chose, kept on this device
// ============================================================
//
// `languageChoice()` is the *chooser*, as `themeSource()` is for the theme:
// `'device'` follows the phone's own language, and a language code is the
// singer's pick. The language the app is showing is a different thing,
// `appLocale()` in src/lib/i18n/locale.ts. `applyLanguageChoice` turns the
// one into the other, and never into a language this build does not ship.
//
// Following the phone reaches only a complete language (`COMPLETE_LOCALES`,
// the store column). A test build also offers the languages being
// translated, and those show only to someone who chose one: a tester whose
// phone is set to Spanish does not meet half-done Spanish by accident.
//
// The choice stays on this device. Its key is outside the `pitchperfect_`
// prefix the settings sync carries (src/db/services/settings-service.ts), on
// purpose: one singer may keep an English tablet and a Spanish phone.
//
// It lives here and not beside `appLocale` because src/lib may not import a
// store: the layer holds the signal it reads, and this store writes to it.

import type { Locale } from '@/lib/i18n/locale'
import { COMPLETE_LOCALES, PLANNED_LOCALES, PSEUDO_LOCALE, resolveLocale, setAppLocale, SHIPPED_LOCALES, } from '@/lib/i18n/locale'
import { createPersistedSignal } from '@/lib/storage'

/** Follow the device's language, or show one language whatever it says. */
export type LanguageChoice = 'device' | Locale

export const LANGUAGE_CHOICE_KEY = 'mp_language'

const CHOICES: readonly string[] = ['device', ...PLANNED_LOCALES, PSEUDO_LOCALE]

const isLanguageChoice = (value: unknown): value is LanguageChoice =>
  typeof value === 'string' && CHOICES.includes(value)

export const [languageChoice, setLanguageChoice] =
  createPersistedSignal<LanguageChoice>(LANGUAGE_CHOICE_KEY, 'device', {
    validator: isLanguageChoice,
  })

/**
 * The language "Match this phone" shows: the first of the device's
 * languages that this build offers complete, and English when none is.
 *
 * @param deviceTags the device's languages, most wanted first, as BCP 47
 *   tags: `navigator.languages`, or the native device's language tag
 * @param shipped the languages this build offers
 * @param complete those of them that are complete
 */
export function followedLocale(
  deviceTags: readonly string[],
  shipped: readonly Locale[] = SHIPPED_LOCALES,
  complete: readonly Locale[] = COMPLETE_LOCALES,
): Locale {
  return resolveLocale(
    deviceTags,
    shipped.filter((locale) => complete.includes(locale)),
  )
}

/**
 * The choice that holds: the stored one, or `'device'` where it names a
 * language this build does not offer (one a test build offered, say).
 */
export function choiceInForce(
  shipped: readonly Locale[] = SHIPPED_LOCALES,
): LanguageChoice {
  const choice = languageChoice()
  return choice !== 'device' && shipped.includes(choice) ? choice : 'device'
}

/**
 * Whether a device's languages can change what "Match this phone" shows:
 * only where the build offers a complete language besides English. Where it
 * does not, every device gets English, and nobody needs to ask one.
 */
export function deviceDecides(
  shipped: readonly Locale[] = SHIPPED_LOCALES,
  complete: readonly Locale[] = COMPLETE_LOCALES,
): boolean {
  return shipped.some((locale) => locale !== 'en' && complete.includes(locale))
}

/**
 * Whether the device's languages decide what shows now: the choice follows
 * the device (`choiceInForce`), and the device can change the answer
 * (`deviceDecides`).
 */
export function choiceNeedsDevice(
  shipped: readonly Locale[] = SHIPPED_LOCALES,
  complete: readonly Locale[] = COMPLETE_LOCALES,
): boolean {
  return choiceInForce(shipped) === 'device' && deviceDecides(shipped, complete)
}

/**
 * The language the choice calls for, without showing it: the language
 * chosen where this build offers it, and otherwise what "Match this phone"
 * shows (`followedLocale`).
 */
export function wantedLocale(
  deviceTags: readonly string[],
  shipped: readonly Locale[] = SHIPPED_LOCALES,
  complete: readonly Locale[] = COMPLETE_LOCALES,
): Locale {
  const choice = choiceInForce(shipped)
  return choice === 'device'
    ? followedLocale(deviceTags, shipped, complete)
    : choice
}

/**
 * Show the language the choice calls for (`wantedLocale`), and say which it
 * was. While only English ships, that is English for everyone, whatever was
 * stored.
 *
 * It does not load the language's catalogs: the caller awaits `loadLocale`
 * (src/lib/i18n/copy.ts), and until they arrive every message reads in
 * English.
 *
 * @param deviceTags the device's languages, most wanted first, as BCP 47
 *   tags: `navigator.languages`, or the native device's language tag
 * @param shipped the languages this build offers
 * @param complete those of them that are complete
 */
export function applyLanguageChoice(
  deviceTags: readonly string[],
  shipped: readonly Locale[] = SHIPPED_LOCALES,
  complete: readonly Locale[] = COMPLETE_LOCALES,
): Locale {
  const locale = wantedLocale(deviceTags, shipped, complete)
  setAppLocale(locale)
  return locale
}
