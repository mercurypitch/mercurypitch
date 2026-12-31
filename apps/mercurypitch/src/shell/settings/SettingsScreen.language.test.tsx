// ============================================================
// The Language row: in a build that offers more than one language
// ============================================================
//
// A build offers the languages of its column of LOCALES
// (store-contents.mjs), and marks those still being translated. One that
// offers English alone has no Language row in its Settings at all
// (SettingsScreen.test.tsx).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { LanguageMessages } from '@/components/language.messages'
import { MESSAGES as LANGUAGE_IN_SPANISH } from '@/components/language.messages.es'
import type * as VoiceTakeService from '@/db/services/voice-take-service'
import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import { applyLanguageChoice, LANGUAGE_CHOICE_KEY, setLanguageChoice, } from '@/stores/locale-store'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import type * as DeviceFactsModule from './device-facts'
import { SettingsScreen } from './SettingsScreen'

const build = vi.hoisted(() => ({
  shipped: ['en', 'es', 'en-XA'] as string[],
  complete: ['en'] as string[],
}))

vi.mock('@/lib/i18n/locale', async (importOriginal) => {
  // The build constant, from the rule each Vite config compiles it with.
  const { offersLanguageChoice } =
    await import('../../../../../scripts/vite-i18n-languages.mjs')
  return {
    ...(await importOriginal<Record<string, unknown>>()),
    get SHIPPED_LOCALES() {
      return build.shipped
    },
    get COMPLETE_LOCALES() {
      return build.complete
    },
    get LANGUAGE_CHOICE() {
      return offersLanguageChoice(build.shipped)
    },
  }
})
vi.mock('./device-facts', async (importOriginal) => ({
  ...(await importOriginal<typeof DeviceFactsModule>()),
  deviceFacts: () => null,
  loadDeviceFacts: vi.fn(async () => null),
}))
vi.mock('@/db/services/voice-take-service', async (importOriginal) => ({
  ...(await importOriginal<typeof VoiceTakeService>()),
  getVoiceStorageSnapshot: vi.fn(),
}))

/** The screen's words in every language the app has. */
const TRANSLATIONS = import.meta.glob<{
  MESSAGES: Translation<LanguageMessages>
}>('@/components/language.messages.*.ts', { eager: true })

let view: RenderedShell | null = null

function row(id: string): HTMLElement | null {
  return (
    view?.container.querySelector<HTMLElement>(`[data-settings-row="${id}"]`) ??
    null
  )
}

function order(): (string | null)[] {
  return [
    ...(view?.container.querySelectorAll('[data-settings-row]') ?? []),
  ].map((node) => node.getAttribute('data-settings-row'))
}

beforeEach(() => {
  build.shipped = ['en', 'es', 'en-XA']
  build.complete = ['en']
})

afterEach(() => {
  view?.unmount()
  view = null
  setLanguageChoice('device')
  localStorage.removeItem(LANGUAGE_CHOICE_KEY)
})

describe('the Language row', () => {
  it('sits beside Appearance, names the language shown, and pushes Language', () => {
    const onPush = vi.fn()
    view = renderShell(() => <SettingsScreen onPush={onPush} />)
    const at = order()

    row('language')?.click()

    expect(at.indexOf('language')).toBe(at.indexOf('appearance') + 1)
    expect(row('language')?.textContent).toBe('LanguageEnglish')
    expect(onPush).toHaveBeenCalledWith('language')
  })

  it('names a language chosen by hand in its own words', () => {
    setLanguageChoice('es')
    applyLanguageChoice([])
    view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)

    expect(row('language')?.textContent).toBe('LanguageEspañol')
  })

  it('says Language in English too where the app speaks another language', () => {
    registerCatalog('i18n:language.es', LANGUAGE_IN_SPANISH)
    setLanguageChoice('es')
    applyLanguageChoice([])
    view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)

    expect(row('language')?.textContent).toBe('Idioma (Language)Español')
  })

  // Whoever chose a language they cannot read finds the way back by it.
  it.each(Object.entries(TRANSLATIONS))(
    'has the English word behind its own in %s',
    (_file, { MESSAGES }) => {
      expect(MESSAGES.title).toMatch(/^\p{L}.* \(Language\)$/u)
    },
  )

  it('is not there in a build that offers English and the pseudo-language alone', () => {
    build.shipped = ['en', 'en-XA']
    view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)

    expect(row('appearance')).not.toBeNull()
    expect(row('language')).toBeNull()
  })
})
