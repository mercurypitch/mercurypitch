// ── A part that did not load, in the phone app ───────────────────────
//
// The app is whole on the phone: no server replaces a part of it, and there
// is no new version to speak of. The card says that a part is missing, in the
// singer's language.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/lib/pwa-service-worker', () => ({
  reloadToLatest: vi.fn(),
  requestUpdateCheck: vi.fn(),
}))

import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { STALE_RELOAD_STAMP_KEY, StaleBuildRecovery, } from './StaleBuildRecovery'

const LANGUAGES = ['es', 'de', 'fr', 'it', 'hr'] as const

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})

/** The card: while it reloads by itself, or asking after that did not help. */
function card(state: 'reloading' | 'asking', reload = vi.fn()): HTMLElement {
  if (state === 'asking')
    sessionStorage.setItem(STALE_RELOAD_STAMP_KEY, String(Date.now()))
  reload.mockReturnValue(new Promise(() => undefined))
  return render(() => <StaleBuildRecovery reload={reload} />).container
}

const words = (root: HTMLElement): string[] =>
  [...root.querySelectorAll('h2, p, button')].map((el) => el.textContent ?? '')

describe('a part that did not load, in the app', () => {
  it('says so in English, and speaks of no new version', () => {
    expect(words(card('reloading'))).toEqual([
      "Part of this page didn't load",
      'Loading it again…',
    ])
    cleanup()
    expect(words(card('asking'))).toEqual([
      "Part of this page didn't load",
      'Reload to get the rest.',
      'Reload now',
    ])
  })

  it('says so in the five other languages', async () => {
    const english = [
      "Part of this page didn't load",
      'Loading it again…',
      'Reload to get the rest.',
      'Reload now',
    ]
    const said: string[] = []
    for (const language of LANGUAGES) {
      await loadLocale(language)
      setAppLocale(language)
      const lines = words(card('reloading'))
      cleanup()
      lines.push(...words(card('asking')))
      cleanup()
      sessionStorage.clear()

      expect(lines, language).toHaveLength(5)
      for (const line of lines) expect(english, language).not.toContain(line)
      said.push(...lines)
    }
    // Five cards of five lines, with the title on both: twenty in all.
    expect(new Set(said).size).toBe(20)
  })

  it('loads the page again at a press', () => {
    const reload = vi.fn()
    const root = card('asking', reload)
    expect(reload).not.toHaveBeenCalled()

    fireEvent.click(root.querySelector('button')!)
    expect(reload).toHaveBeenCalledOnce()
  })
})
