// ============================================================
// Locale store: the language the singer chose, kept on this device
// ============================================================

import { afterEach, describe, expect, it } from 'vitest'
import { appLocale } from '@/lib/i18n/locale'
import { CHOICE_KEY } from '@/lib/i18n/page-language'
import { applyPersistedValue } from '@/lib/storage'
import { applyLanguageChoice, choiceInForce, choiceNeedsDevice, followedLocale, LANGUAGE_CHOICE_KEY, languageChoice, setLanguageChoice, wantedLocale, } from './locale-store'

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

  it('is kept where a page of the website looks for it before it draws', () => {
    setLanguageChoice('hr')

    expect(localStorage.getItem(CHOICE_KEY)).toBe('hr')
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

  it('follows the device once its language ships complete', () => {
    const shown = applyLanguageChoice(['es-MX'], ['en', 'es'], ['en', 'es'])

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

    const shown = applyLanguageChoice(['es-MX'], ['en', 'es'], ['en', 'es'])

    expect(shown).toBe('es')
  })

  it('shows English on a device whose languages do not ship', () => {
    const shown = applyLanguageChoice(['pt-BR'], ['en', 'es'])

    expect(shown).toBe('en')
  })
})

// A test build offers the languages being translated, and a tester whose
// phone is set to one must not meet it half done by accident: "Match this
// phone" follows a device only into a complete language (the store column),
// and one still being translated shows only to someone who chose it.
describe('a language still being translated', () => {
  const OFFERED = ['en', 'es'] as const
  const COMPLETE = ['en'] as const

  it('is not where a device set to it is followed', () => {
    const shown = applyLanguageChoice(['es-MX'], OFFERED, COMPLETE)

    expect(shown).toBe('en')
    expect(appLocale()).toBe('en')
  })

  it('shows to a singer who chose it', () => {
    setLanguageChoice('es')

    const shown = applyLanguageChoice(['de-DE'], OFFERED, COMPLETE)

    expect(shown).toBe('es')
    expect(appLocale()).toBe('es')
  })

  it('is not what "Match this phone" names on a phone set to it', () => {
    expect(followedLocale(['es-ES', 'en-GB'], OFFERED, COMPLETE)).toBe('en')
    expect(followedLocale(['es-ES'], OFFERED, ['en', 'es'])).toBe('es')
  })
})

describe('the pseudo-language', () => {
  it('shows where it was chosen, in a build that offers it', () => {
    setLanguageChoice('en-XA')

    expect(wantedLocale(['es-ES'], ['en', 'es', 'en-XA'], ['en'])).toBe('en-XA')
  })

  it('is English where the build does not offer it', () => {
    setLanguageChoice('en-XA')

    expect(wantedLocale(['es-ES'], ['en'], ['en'])).toBe('en')
  })
})

describe('the choice in force', () => {
  it('is the stored language where the build offers it', () => {
    setLanguageChoice('es')

    expect(choiceInForce(['en', 'es'])).toBe('es')
  })

  it('follows the device where the stored language is not offered', () => {
    setLanguageChoice('hr')

    expect(choiceInForce(['en', 'es'])).toBe('device')
  })

  it('reads the language it shows without showing it', () => {
    setLanguageChoice('es')

    expect(wantedLocale([], ['en', 'es'], ['en'])).toBe('es')
    expect(appLocale()).toBe('en')
  })
})

// Asking a phone its language is a call to the plugin. A build that offers
// English alone, and every choice of one language, is answered without it.
describe('whether the device has to be asked', () => {
  it('is never, in a build whose only complete language is English', () => {
    expect(choiceNeedsDevice(['en'], ['en'])).toBe(false)
    expect(choiceNeedsDevice(['en', 'en-XA'], ['en'])).toBe(false)
    expect(choiceNeedsDevice(['en', 'es', 'en-XA'], ['en'])).toBe(false)
  })

  it('is when the choice follows the device into a complete language', () => {
    expect(choiceNeedsDevice(['en', 'es'], ['en', 'es'])).toBe(true)
  })

  it('is not when a language the build offers was chosen', () => {
    setLanguageChoice('en')

    expect(choiceNeedsDevice(['en', 'es'], ['en', 'es'])).toBe(false)
  })
})
