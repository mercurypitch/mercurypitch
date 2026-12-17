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
// The choice stays on this device. Its key is outside the `pitchperfect_`
// prefix the settings sync carries (src/db/services/settings-service.ts), on
// purpose: one singer may keep an English tablet and a Spanish phone.
//
// It lives here and not beside `appLocale` because src/lib may not import a
// store: the layer holds the signal it reads, and this store writes to it.

import type { Locale } from '@/lib/i18n/locale'
import { PLANNED_LOCALES, PSEUDO_LOCALE, resolveLocale, setAppLocale, SHIPPED_LOCALES, } from '@/lib/i18n/locale'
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
 * Show the language the choice calls for, and say which it was.
 *
 * A chosen language shows if this build ships it. Otherwise, and for
 * `'device'`, the app takes the first of the device's languages that ships,
 * and English when none does. While only English ships, that is English for
 * everyone, whatever was stored.
 *
 * It does not load the language's catalogs: the caller awaits `loadLocale`
 * (src/lib/i18n/copy.ts), and until they arrive every message reads in
 * English.
 *
 * @param deviceTags the device's languages, most wanted first, as BCP 47
 *   tags: `navigator.languages`, or the native device's language tag
 * @param shipped the languages this build offers
 */
export function applyLanguageChoice(
  deviceTags: readonly string[],
  shipped: readonly Locale[] = SHIPPED_LOCALES,
): Locale {
  const choice = languageChoice()
  const locale =
    choice !== 'device' && shipped.includes(choice)
      ? choice
      : resolveLocale(deviceTags, shipped)
  setAppLocale(locale)
  return locale
}
