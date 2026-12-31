// ============================================================
// Which language a page opens in, and how long it waits for the words
// ============================================================
//
// The table is a build constant, so each test imports the module fresh in a
// build of its own (`build`). The late module is a double: what it does is
// its own test's (src/lib/page-words.test.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as PageLanguage from './page-language'

/** The Ear Quiz in two languages, the Voice Mirror in one, the rest in English. */
const TABLE = { 'ear-quiz': ['es', 'de'], mirror: ['fr'] }

/** The words' arrival, for the test to settle. */
let words: PromiseWithResolvers<void>
const showPageIn = vi.fn(() => words.promise)
const loadedLate = vi.fn()

async function build(
  table: object | null = TABLE,
): Promise<typeof PageLanguage> {
  vi.stubGlobal('__PAGE_LANGUAGES__', table)
  return import('./page-language')
}

const browserSpeaks = (...languages: string[]): void => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages)
}

/** Let the late module load and its promises settle. */
const settle = (): Promise<unknown> => vi.advanceTimersByTimeAsync(0)

beforeEach(() => {
  vi.resetModules()
  vi.useFakeTimers()
  localStorage.clear()
  words = Promise.withResolvers()
  vi.doMock('@/lib/page-words', () => {
    loadedLate()
    return { showPageIn }
  })
})

afterEach(() => {
  vi.doUnmock('@/lib/page-words')
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  showPageIn.mockClear()
  loadedLate.mockClear()
})

describe('a page in English', () => {
  it('is drawn at once and loads nothing, on an English browser', async () => {
    const { inPageLanguage } = await build()
    browserSpeaks('en-GB', 'es')
    const draw = vi.fn()

    inPageLanguage('ear-quiz', draw)
    const drawnInTheSameTask = draw.mock.calls.length
    await settle()

    expect(drawnInTheSameTask).toBe(1)
    expect(loadedLate).not.toHaveBeenCalled()
  })

  it('is drawn at once where it offers nothing else, whatever the browser asks for', async () => {
    const { inPageLanguage, pageLocales } = await build()
    browserSpeaks('es-ES')
    localStorage.setItem('mp_language', 'es')
    const draw = vi.fn()

    inPageLanguage('glass', draw)

    expect(draw).toHaveBeenCalledOnce()
    expect(pageLocales()).toEqual(['en'])
  })

  it('is drawn at once in a build whose pages are all English', async () => {
    const { inPageLanguage, PAGES_IN_LANGUAGES } = await build(null)
    browserSpeaks('es-ES')
    const draw = vi.fn()

    inPageLanguage('ear-quiz', draw)

    expect(PAGES_IN_LANGUAGES).toBe(false)
    expect(draw).toHaveBeenCalledOnce()
  })
})

describe('the language a page asks for', () => {
  /** What the page asked the late module for, or English. */
  async function asked(): Promise<string> {
    const { inPageLanguage } = await build()
    inPageLanguage('ear-quiz', () => {})
    await settle()
    const [call] = showPageIn.mock.calls as unknown as [string, string][]
    return call === undefined ? 'en' : call[1]
  }

  it('is the first of the browser’s that the page offers', async () => {
    browserSpeaks('pt-BR', 'de-AT', 'es')

    expect(await asked()).toBe('de')
  })

  it.each([
    ['es', 'en-US', 'es'],
    ['en', 'es-ES', 'en'],
  ])('is the choice %s before a browser in %s', async (choice, tag, shown) => {
    localStorage.setItem('mp_language', choice)
    browserSpeaks(tag)

    expect(await asked()).toBe(shown)
  })

  it.each(['device', 'hr'])(
    'is the browser’s under the choice %s, which names none this page offers',
    async (choice) => {
      localStorage.setItem('mp_language', choice)
      browserSpeaks('es-MX')

      expect(await asked()).toBe('es')
    },
  )

  it('is the browser’s where the page may keep nothing', async () => {
    localStorage.setItem('mp_language', 'de')
    vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
      throw new DOMException('The operation is insecure.', 'SecurityError')
    })
    browserSpeaks('es-ES')

    expect(await asked()).toBe('es')
  })
})

describe('a page in another language', () => {
  beforeEach(() => browserSpeaks('es-ES'))

  it('is drawn once its words are there, and says so to what stands beside it', async () => {
    const { inPageLanguage, pageHere, pageLocales, pageWordsPending } =
      await build()
    const draw = vi.fn()
    const title = (): string => 'Prueba de oído'

    inPageLanguage('ear-quiz', draw, title)
    await settle()
    const before = { drawn: draw.mock.calls.length, waits: pageWordsPending() }
    words.resolve()
    await settle()

    expect(showPageIn).toHaveBeenCalledWith('ear-quiz', 'es', title)
    expect(before).toEqual({ drawn: 0, waits: true })
    expect(draw).toHaveBeenCalledOnce()
    expect(pageWordsPending()).toBe(false)
    expect([pageHere(), pageLocales()]).toEqual([
      'ear-quiz',
      ['en', 'es', 'de'],
    ])
  })

  it('is drawn in English after 1.5 seconds, and not again when the words come', async () => {
    const { inPageLanguage, pageWordsPending, pageWordsUnderway } =
      await build()
    const draw = vi.fn()

    inPageLanguage('ear-quiz', draw)
    await vi.advanceTimersByTimeAsync(1499)
    const justBefore = draw.mock.calls.length
    await vi.advanceTimersByTimeAsync(1)
    const late = {
      drawn: draw.mock.calls.length,
      waits: pageWordsPending(),
      underway: pageWordsUnderway(),
    }
    words.resolve()
    await settle()

    expect(justBefore).toBe(0)
    expect(late).toEqual({ drawn: 1, waits: false, underway: true })
    expect(draw).toHaveBeenCalledOnce()
    expect(pageWordsUnderway()).toBe(false)
  })

  it('is drawn in English as soon as a file of its words is known to be missing', async () => {
    const { inPageLanguage, pageWordsUnderway } = await build()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const draw = vi.fn()

    inPageLanguage('ear-quiz', draw)
    words.reject(new Error('Failed to fetch dynamically imported module'))
    await settle()

    expect(draw).toHaveBeenCalledOnce()
    expect(pageWordsUnderway()).toBe(false)
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      '[i18n] this page\'s "es" words did not arrive; it stays in English',
      expect.any(Error),
    )
  })
})
