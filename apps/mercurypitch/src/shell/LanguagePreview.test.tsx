// ============================================================
// The Developer screen's Language preview
// ============================================================
//
// A test build's way to the pseudo-language, and to a language still being
// translated: every language the build offers, the pseudo-language, and
// "Match this phone" to go back. Under them, what the phone and its web
// view say their language is: the device check the boot depends on.

import type * as CapacitorCore from '@capacitor/core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { appLocale } from '@/lib/i18n/locale'
import { LANGUAGE_CHOICE_KEY, setLanguageChoice } from '@/stores/locale-store'
import { takeChoiceFocus } from './app-language'
import { LanguagePreview } from './LanguagePreview'
import type { RenderedShell } from './render-for-test'
import { renderShell } from './render-for-test'

const build = vi.hoisted(() => ({
  shipped: ['en', 'es', 'en-XA'] as string[],
  complete: ['en'] as string[],
}))

vi.mock('@/lib/i18n/locale', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get SHIPPED_LOCALES() {
    return build.shipped
  },
  get COMPLETE_LOCALES() {
    return build.complete
  },
}))

const platform = vi.hoisted(() => ({ native: true, tag: 'es-ES' }))

vi.mock('@capacitor/core', async (importOriginal) => {
  const actual = await importOriginal<typeof CapacitorCore>()
  return {
    ...actual,
    Capacitor: { ...actual.Capacitor, isNativePlatform: () => platform.native },
  }
})
vi.mock('@capacitor/device', () => ({
  Device: {
    getLanguageTag: () => Promise.resolve({ value: platform.tag }),
  },
}))

let view: RenderedShell | null = null

function rows(): string[] {
  return [
    ...(view?.container.querySelectorAll<HTMLElement>('[role="radio"]') ?? []),
  ].map((node) => node.textContent ?? '')
}

function checked(): string[] {
  return [
    ...(view?.container.querySelectorAll<HTMLElement>(
      '[role="radio"][aria-checked="true"]',
    ) ?? []),
  ].map((node) => node.dataset.choice ?? '')
}

function said(id: string): string {
  return (
    view?.container.querySelector(`[data-settings-row="${id}"]`)?.textContent ??
    ''
  )
}

async function settle(): Promise<void> {
  for (let turn = 0; turn < 20; turn += 1) await Promise.resolve()
}

beforeEach(() => {
  build.shipped = ['en', 'es', 'en-XA']
  build.complete = ['en']
  platform.native = true
  platform.tag = 'es-ES'
})

afterEach(() => {
  view?.unmount()
  view = null
  takeChoiceFocus()
  setLanguageChoice('device')
  localStorage.removeItem(LANGUAGE_CHOICE_KEY)
  document.documentElement.lang = 'en'
  vi.restoreAllMocks()
})

describe('the Language preview', () => {
  it('offers every language of the build, then the pseudo-language', () => {
    view = renderShell(() => <LanguagePreview />)

    expect(rows()).toEqual([
      'Match this phone (English)',
      'English',
      'EspañolTranslation in progress. Some screens are still in English.',
      'Pseudo-languageEnglish, accented and about a third longer, in brackets. Text without brackets was never moved onto the language layer.',
    ])
    expect(checked()).toEqual(['device'])
  })

  it('shows the app in the pseudo-language', async () => {
    view = renderShell(() => <LanguagePreview />)

    view.container.querySelector<HTMLElement>('[data-choice="en-XA"]')?.click()
    // The names of the badges load with it, which takes more than a turn.
    await vi.waitFor(() => {
      expect(appLocale()).toBe('en-XA')
    })

    expect(document.documentElement.lang).toBe('en-XA')
    expect(checked()).toEqual(['en-XA'])
  })

  it('has no pseudo-language to offer in a build without it', () => {
    build.shipped = ['en', 'es']
    view = renderShell(() => <LanguagePreview />)

    expect(rows()).toHaveLength(3)
  })

  it('prints what the phone and its web view say their language is', async () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US', 'en'])
    view = renderShell(() => <LanguagePreview />)
    await settle()

    expect(said('language-device-tag')).toBe('Device.getLanguageTag()es-ES')
    expect(said('language-web-view')).toBe('navigator.languagesen-US, en')
  })

  it('says so where there is no phone to ask', async () => {
    platform.native = false
    view = renderShell(() => <LanguagePreview />)
    await settle()

    expect(said('language-device-tag')).toBe(
      'Device.getLanguageTag()Not on a phone',
    )
  })
})
