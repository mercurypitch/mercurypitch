// ============================================================
// Locale store: the language the singer chose, kept on this device
// ============================================================

import { afterEach, describe, expect, it } from 'vitest'
import { appLocale } from '@/lib/i18n/locale'
import { applyPersistedValue } from '@/lib/storage'
import { applyLanguageChoice, LANGUAGE_CHOICE_KEY, languageChoice, setLanguageChoice, } from './locale-store'

afterEach(() => {
  setLanguageChoice('device')
  localStorage.removeItem(LANGUAGE_CHOICE_KEY)
})

describe('languageChoice', () => {
  it('follows the device until the singer chooses a language', () => {
    expect(languageChoice()).toBe('device')
  })

  it('writes a choice to this device', () => {
    setLanguageChoice('hr')

    expect(languageChoice()).toBe('hr')
    expect(localStorage.getItem(LANGUAGE_CHOICE_KEY)).toBe('hr')
  })

  it('takes a stored language', () => {
    applyPersistedValue(LANGUAGE_CHOICE_KEY, 'de')

    expect(languageChoice()).toBe('de')
  })

  it('rejects a stored value that is no language of the app', () => {
    applyPersistedValue(LANGUAGE_CHOICE_KEY, 'tlh')

    expect(languageChoice()).toBe('device')
  })

  it('rejects a stored region tag, which is not how a choice is written', () => {
    applyPersistedValue(LANGUAGE_CHOICE_KEY, 'es-MX')

    expect(languageChoice()).toBe('device')
  })

  it('is kept under a key the settings sync does not carry', () => {
    expect(LANGUAGE_CHOICE_KEY.startsWith('pitchperfect_')).toBe(false)
  })
})

describe('applyLanguageChoice', () => {
  it('keeps English while only English ships, whatever the device asks for', () => {
    const shown = applyLanguageChoice(['es-ES', 'de-DE'])

    expect(shown).toBe('en')
    expect(appLocale()).toBe('en')
  })

  it('keeps English while only English ships, whatever the singer chose', () => {
    setLanguageChoice('es')

    const shown = applyLanguageChoice(['es-ES'])

    expect(shown).toBe('en')
    expect(appLocale()).toBe('en')
  })

  it('follows the device once its language ships', () => {
    const shown = applyLanguageChoice(['es-MX'], ['en', 'es'])

    expect(shown).toBe('es')
    expect(appLocale()).toBe('es')
  })

  it('puts the choice ahead of the device', () => {
    setLanguageChoice('de')

    const shown = applyLanguageChoice(['es-MX'], ['en', 'es', 'de'])

    expect(shown).toBe('de')
    expect(appLocale()).toBe('de')
  })

  it('follows the device when the chosen language does not ship', () => {
    setLanguageChoice('hr')

    const shown = applyLanguageChoice(['es-MX'], ['en', 'es'])

    expect(shown).toBe('es')
  })

  it('shows English on a device whose languages do not ship', () => {
    const shown = applyLanguageChoice(['pt-BR'], ['en', 'es'])

    expect(shown).toBe('en')
  })
})
