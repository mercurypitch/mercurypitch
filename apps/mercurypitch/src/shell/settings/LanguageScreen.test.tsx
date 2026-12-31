// ============================================================
// Language: follow the phone, or one language by hand
// ============================================================
//
// A test build's languages (store-contents.mjs LOCALES, the `all` column,
// with the Developer screen): English, Spanish still being translated, and
// the pseudo-language, which only the Developer screen offers.

import { render } from 'solid-js/web'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MESSAGES as LANGUAGE_IN_SPANISH } from '@/components/language.messages.es'
import { registerCatalog } from '@/lib/i18n/copy'
import { appLocale } from '@/lib/i18n/locale'
import { expectFullyTranslated, withLocale } from '@/lib/i18n/testing'
import { LANGUAGE_CHOICE_KEY, languageChoice, setLanguageChoice, } from '@/stores/locale-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { followLanguageChanges, takeChoiceFocus } from '../app-language'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { pushed, pushedStack, pushSettingsScreen, resetRunShell, } from '../run-shell-store'
import { ShellScreens } from '../ShellScreens'
import { LanguageScreen } from './LanguageScreen'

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

let view: RenderedShell | null = null
let unfollow: () => void = () => undefined

/** Each row as a person reads it: its words, top to bottom. */
function rows(): string[] {
  return [
    ...(view?.container.querySelectorAll<HTMLElement>('[role="radio"]') ?? []),
  ].map((node) => node.textContent ?? '')
}

function choice(id: string): HTMLElement | null {
  return (
    view?.container.querySelector<HTMLElement>(`[data-choice="${id}"]`) ?? null
  )
}

function checked(): string[] {
  return [
    ...(view?.container.querySelectorAll<HTMLElement>(
      '[role="radio"][aria-checked="true"]',
    ) ?? []),
  ].map((node) => node.dataset.choice ?? '')
}

/** Every promise already settled has run its callbacks. */
async function settle(): Promise<void> {
  for (let turn = 0; turn < 20; turn += 1) await Promise.resolve()
}

/** How long Spanish may take: its words are files of their own, and the
 *  first change to it reads them all. */
const SPANISH_MS = 15_000

/** Spanish is on screen, its words read. */
async function spanishShown(): Promise<void> {
  await vi.waitFor(
    () => {
      expect(appLocale()).toBe('es')
    },
    { timeout: SPANISH_MS },
  )
  await settle()
}

beforeEach(() => {
  build.shipped = ['en', 'es', 'en-XA']
  build.complete = ['en']
  resetRunShell()
})

afterEach(() => {
  view?.unmount()
  view = null
  unfollow()
  unfollow = () => undefined
  takeChoiceFocus()
  resetRunShell()
  setLanguageChoice('device')
  localStorage.removeItem(LANGUAGE_CHOICE_KEY)
  document.documentElement.lang = 'en'
})

describe('Language', () => {
  it('offers "Match this phone" first, then each language in its own words', () => {
    view = renderShell(() => <LanguageScreen />)

    expect(rows()).toEqual([
      'Match this phone (English)',
      'English',
      'EspañolTranslation in progress. Some screens are still in English.',
    ])
    expect(checked()).toEqual(['device'])
  })

  it('names the iPad on an iPad', () => {
    const restore = actAsIpad()
    view = renderShell(() => <LanguageScreen />)
    const first = rows()[0]
    restore()

    expect(first).toBe('Match this iPad (English)')
  })

  it('names the tablet on an Android tablet', () => {
    // An Android tablet's web view leaves "Mobile" out (device-noun.ts).
    const agent = vi
      .spyOn(navigator, 'userAgent', 'get')
      .mockReturnValue('Mozilla/5.0 (Linux; Android 15; K) AppleWebKit/537.36')
    view = renderShell(() => <LanguageScreen />)
    const first = rows()[0]
    agent.mockRestore()

    expect(first).toBe('Match this tablet (English)')
  })

  it("names the phone's own language once that language is complete", async () => {
    build.shipped = ['en', 'es']
    build.complete = ['en', 'es']
    const languages = vi
      .spyOn(navigator, 'languages', 'get')
      .mockReturnValue(['es-AR'])
    view = renderShell(() => <LanguageScreen />)
    await settle()
    languages.mockRestore()

    expect(rows()).toEqual(['Match this phone (Español)', 'English', 'Español'])
  })

  it(
    'shows Spanish on Español, though it is not finished, and marks Español alone',
    async () => {
      view = renderShell(() => <LanguageScreen />)

      choice('es')?.click()
      await spanishShown()

      expect(languageChoice()).toBe('es')
      expect(appLocale()).toBe('es')
      expect(document.documentElement.lang).toBe('es')
      expect(checked()).toEqual(['es'])
    },
    SPANISH_MS,
  )

  it('hands back to the phone on "Match this phone"', async () => {
    setLanguageChoice('es')
    view = renderShell(() => <LanguageScreen />)

    choice('device')?.click()
    await settle()

    expect(languageChoice()).toBe('device')
    expect(appLocale()).toBe('en')
    expect(checked()).toEqual(['device'])
  })

  it('marks the pseudo-language chosen on the Developer screen, on a row of its own', () => {
    setLanguageChoice('en-XA')
    view = renderShell(() => <LanguageScreen />)

    expect(rows().at(-1)).toBe('Pseudo-languageChosen on the Developer screen')
    expect(checked()).toEqual(['en-XA'])
  })

  it('marks "Match this phone" where the stored language is not offered here', () => {
    setLanguageChoice('hr')
    view = renderShell(() => <LanguageScreen />)

    expect(checked()).toEqual(['device'])
  })

  it('comes through the language layer, all but the names of the languages', () => {
    setLanguageChoice('en-XA')

    withLocale('en-XA', () => {
      view = renderShell(() => <LanguageScreen />)
      expectFullyTranslated(view.container, { names: ['English', 'Español'] })
      expect(
        view.container.querySelector('[data-choice="device"]')?.textContent,
      ).toMatch(/^⟦Ṁàţçĥ ţĥîš þĥöñé \(English\)[· ]+⟧$/u)
    })
  })
})

// Navigation lives in stores (run-shell-store.ts), so drawing the app again
// puts the singer back where the change was made.
describe('after a change of language', () => {
  it(
    'is on screen again, with the new choice marked and focused',
    async () => {
      // A catalog registers as its file loads, once, and the cleanup after
      // each test forgets it.
      registerCatalog('i18n:language.es', LANGUAGE_IN_SPANISH)
      const container = document.createElement('div')
      document.body.appendChild(container)
      let dispose = render(() => <ShellScreens />, container)
      unfollow = followLanguageChanges({
        redraw: () => {
          dispose()
          dispose = render(() => <ShellScreens />, container)
        },
      })
      pushSettingsScreen('language')
      const before = container.querySelector('[data-testid="language-screen"]')

      container.querySelector<HTMLElement>('[data-choice="es"]')?.click()
      await spanishShown()
      const after = container.querySelector('[data-testid="language-screen"]')
      const focused = document.activeElement as HTMLElement | null
      const marked = [
        ...container.querySelectorAll<HTMLElement>('[aria-checked="true"]'),
      ].map((node) => node.dataset.choice)
      const title = container
        .querySelector('[data-testid="shell-pushed"]')
        ?.getAttribute('aria-label')
      dispose()
      container.remove()

      expect(before).not.toBeNull()
      expect(after).not.toBeNull()
      expect(after).not.toBe(before)
      expect(pushedStack()).toEqual(['settings', 'language'])
      expect(pushed()).toBe('language')
      expect(title).toBe('Idioma (Language)')
      expect(marked).toEqual(['es'])
      expect(focused?.dataset.choice).toBe('es')
    },
    SPANISH_MS,
  )
})
