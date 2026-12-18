// ============================================================
// The device's languages, for "Match this phone"
// ============================================================
//
// Natively the phone's language comes from the device plugin
// (`Device.getLanguageTag()`: iOS's first preferred language, Android's
// default locale), not from the web view's `navigator.languages`. The web
// view of an app that declares English alone may say English whatever the
// phone is set to. Whether the plugin says more inside that web view is a
// check on a real phone: the Developer screen's Language section prints
// both (LanguagePreview.tsx).
//
// On the web, and wherever the plugin fails, the web view answers.

import { Capacitor } from '@capacitor/core'
import { Device } from '@capacitor/device'

/** The web view's languages, most wanted first. */
export function webViewLanguages(): readonly string[] {
  if (typeof navigator === 'undefined') return []
  const listed = navigator.languages
  if (listed !== undefined && listed.length > 0) return listed
  return navigator.language === '' ? [] : [navigator.language]
}

/**
 * The device plugin's language tag, as a phone gives it ("es-ES"). Null off
 * a phone, and where the plugin fails, which it says once.
 */
export async function nativeLanguageTag(): Promise<string | null> {
  if (!Capacitor.isNativePlatform()) return null
  try {
    const { value } = await Device.getLanguageTag()
    return value
  } catch (error) {
    console.warn(
      "[i18n] the device plugin did not say the phone's language; the web view's is used",
      error,
    )
    return null
  }
}

/**
 * The device's languages, most wanted first, as BCP 47 tags: the plugin's
 * tag on a phone, the web view's list elsewhere or when the plugin fails.
 * Never rejects.
 */
export async function deviceLanguageTags(): Promise<readonly string[]> {
  const tag = await nativeLanguageTag()
  return tag === null ? webViewLanguages() : [tag]
}
