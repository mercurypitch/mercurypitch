// ============================================================
// LanguageRow: the languages of a page, and the choice of one
// ============================================================

import { fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { registerCatalog } from '@/lib/i18n/copy'
import { LANGUAGE_NAMES } from '@/lib/i18n/locale'
import { inPageLanguage } from '@/lib/i18n/page-language'
import { untranslatedText, withLocale } from '@/lib/i18n/testing'
import { LANGUAGE_CHOICE_KEY, setLanguageChoice } from '@/stores/locale-store'
import { MESSAGES as BROWSER_IN_SPANISH } from './browser-language.messages.es'
import { MESSAGES as LANGUAGE_IN_SPANISH } from './language.messages.es'
import { LanguageRow } from './LanguageRow'
import { LanguageSetting } from './LanguageSetting'

// What the pages offer is a build constant: the Ear Quiz of this build is in
// three languages, and every other page in English.
vi.hoisted(() => {
  vi.stubGlobal('__PAGE_LANGUAGES__', { 'ear-quiz': ['es', 'de'] })
})

const reload = vi.fn()

const browserSpeaks = (...languages: string[]): void => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages)
}

const choices = (): HTMLElement[] => screen.getAllByRole('button')

const chosen = (): (string | null)[] =>
  choices()
    .filter((button) => button.getAttribute('aria-pressed') === 'true')
    .map((button) => button.textContent)

beforeEach(() => {
  browserSpeaks('en-US')
  inPageLanguage('ear-quiz', () => {})
  vi.stubGlobal('location', { ...window.location, reload })
})

afterEach(() => {
  setLanguageChoice('device')
  localStorage.removeItem(LANGUAGE_CHOICE_KEY)
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  reload.mockClear()
})

describe('LanguageRow', () => {
  it('offers the browser’s language first, then each of the page’s by its own name', () => {
    render(() => <LanguageRow />)

    expect(
      choices().map((button) => [button.textContent, button.lang]),
    ).toEqual([
      ['Match this browser (English)', ''],
      ['English', 'en'],
      ['Español', 'es'],
      ['Deutsch', 'de'],
    ])
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument()
    expect(chosen()).toEqual(['Match this browser (English)'])
  })

  it('names the first of the browser’s languages that the page offers', () => {
    browserSpeaks('pt-BR', 'de-AT', 'es')

    render(() => <LanguageRow />)

    expect(choices()[0]).toHaveTextContent('Match this browser (Deutsch)')
  })

  it('says all of it in the page’s language, with the English word behind its name', () => {
    browserSpeaks('es-ES')
    registerCatalog('i18n:browser-language.es', BROWSER_IN_SPANISH)
    registerCatalog('i18n:language.es', LANGUAGE_IN_SPANISH)

    withLocale('es', () => {
      render(() => <LanguageRow />)

      expect(choices()[0]).toHaveTextContent(
        'Usar el de este navegador (Español)',
      )
      expect(
        screen.getByRole('group', { name: 'Idioma (Language)' }),
      ).toBeInTheDocument()
    })
  })

  it('keeps a choice on this device, and loads the page again in it', () => {
    render(() => <LanguageRow />)

    fireEvent.click(screen.getByRole('button', { name: 'Español' }))

    expect(localStorage.getItem(LANGUAGE_CHOICE_KEY)).toBe('es')
    expect(chosen()).toEqual(['Español'])
    expect(reload).toHaveBeenCalledOnce()
  })

  it('does not load the page again for the language it shows already', () => {
    render(() => <LanguageRow />)

    fireEvent.click(screen.getByRole('button', { name: 'English' }))

    expect(localStorage.getItem(LANGUAGE_CHOICE_KEY)).toBe('en')
    expect(chosen()).toEqual(['English'])
    expect(reload).not.toHaveBeenCalled()
  })

  it('follows the browser again when it is told to', () => {
    setLanguageChoice('es')

    withLocale('es', () => {
      render(() => <LanguageRow />)
      fireEvent.click(choices()[0])

      expect(localStorage.getItem(LANGUAGE_CHOICE_KEY)).toBe('device')
      expect(reload).toHaveBeenCalledOnce()
    })
  })

  it('stays where it is in a browser that lets the page keep no choice', () => {
    const refuse = (): never => {
      throw new DOMException('The operation is insecure.', 'SecurityError')
    }
    vi.spyOn(localStorage, 'getItem').mockImplementation(refuse)
    vi.spyOn(localStorage, 'setItem').mockImplementation(refuse)
    render(() => <LanguageRow />)

    fireEvent.click(screen.getByRole('button', { name: 'Español' }))

    expect(reload).not.toHaveBeenCalled()
  })

  it('follows the browser under a choice this page does not offer, and keeps it', () => {
    setLanguageChoice('hr')

    render(() => <LanguageRow />)

    expect(chosen()).toEqual(['Match this browser (English)'])
    expect(localStorage.getItem(LANGUAGE_CHOICE_KEY)).toBe('hr')
  })
})

describe('LanguageSetting', () => {
  it('is the row under its own title', async () => {
    render(() => <LanguageSetting />)

    expect(
      await screen.findByRole('heading', { name: 'Language' }),
    ).toBeInTheDocument()
    expect(choices()).toHaveLength(4)
  })

  it('is not there on a page in English alone', () => {
    inPageLanguage('app', () => {})

    const { container } = render(() => <LanguageSetting />)

    expect(container).toBeEmptyDOMElement()
  })

  it('reads every word of its own from the messages', async () => {
    const { container } = render(() => <LanguageSetting />)
    await screen.findAllByRole('button')

    withLocale('en-XA', () => {
      expect(
        untranslatedText(container, { names: Object.values(LANGUAGE_NAMES) }),
      ).toEqual([])
    })
  })
})
