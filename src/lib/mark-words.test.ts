// ============================================================
// A mark's words as the app draws them: the server's in English, others by table
// ============================================================

import { createMemo, createRoot } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Locale } from './i18n/locale'

const MARK_TABLE = './mark-table'

/** The module as an app that has just started has it, and what it reads. */
async function started() {
  vi.resetModules()
  const { setAppLocale } = await import('./i18n/locale')
  const { registerCatalog } = await import('./i18n/copy')
  const { PSEUDO_LANGUAGE } = await import('./i18n/pseudo')
  const { loadMarkWords, markHow, markLine, markName } =
    await import('./mark-words')
  return {
    loadMarkWords,
    registerCatalog,
    pseudo: (text: string) => PSEUDO_LANGUAGE.localize(text),
    show: (locale: Locale) => setAppLocale(locale),
    /** First Victory's three texts, as a screen that stays open has them. */
    drawn: createRoot(() => {
      const texts = createMemo(() => [
        markName('First Victory'),
        markLine('First Victory', 'Complete a basics challenge'),
        markHow('First Victory', 'Complete any basics challenge'),
      ])
      return texts
    }),
    markLine,
    markName,
  }
}

const ENGLISH = [
  'First Victory',
  'Complete a basics challenge',
  'Complete any basics challenge',
]

afterEach(() => {
  vi.doUnmock(MARK_TABLE)
  vi.restoreAllMocks()
})

describe('in English', () => {
  it("says the server's own text, with a table in as well", async () => {
    vi.doMock(MARK_TABLE, () => ({ markText: () => 'from the table' }))
    const app = await started()
    expect(app.drawn()).toEqual(ENGLISH)

    await app.loadMarkWords()

    expect(app.drawn()).toEqual(ENGLISH)
    expect(app.markLine('Ninety Nights', 'Practice on ninety nights.')).toBe(
      'Practice on ninety nights.',
    )
  })
})

describe('in another language', () => {
  it("stands in the server's English, then draws again once the table is in", async () => {
    const app = await started()
    app.show('en-XA')
    expect(app.drawn()).toEqual(ENGLISH)

    await app.loadMarkWords()

    expect(app.drawn()).toEqual(ENGLISH.map(app.pseudo))
    app.show('en')
    expect(app.drawn()).toEqual(ENGLISH)
  })

  it('leaves the table to whoever loads the language: a read asks for none', async () => {
    const asked = vi.fn()
    vi.doMock(MARK_TABLE, () => {
      asked()
      return { markText: () => 'from the table' }
    })
    const app = await started()
    app.show('en-XA')

    expect(app.drawn()).toEqual(ENGLISH)
    await new Promise((resolve) => setTimeout(resolve, 20))

    expect(asked).not.toHaveBeenCalled()
    expect(app.drawn()).toEqual(ENGLISH)
  })

  it('has the words at once where the table came with the language', async () => {
    const app = await started()
    await app.loadMarkWords()
    app.show('en-XA')
    expect(app.drawn()).toEqual(ENGLISH.map(app.pseudo))
  })

  it("reads a translation, and the server's English for what it lacks", async () => {
    const app = await started()
    app.show('de')
    await app.loadMarkWords()
    expect(app.drawn()).toEqual(ENGLISH)

    app.registerCatalog('i18n:badges.de', {
      'First Victory': 'NAME',
      'First Victory: how': 'HOW',
    })

    expect(app.drawn()).toEqual(['NAME', 'Complete a basics challenge', 'HOW'])
    expect(app.markName('Ninety Nights')).toBe('Ninety Nights')
  })

  it('goes on in English when the table does not come, and says so once', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue()
    vi.doMock(MARK_TABLE, () => {
      throw new Error('offline')
    })
    const app = await started()
    app.show('en-XA')
    expect(app.drawn()).toEqual(ENGLISH)

    await app.loadMarkWords()
    app.show('de')

    expect(app.drawn()).toEqual(ENGLISH)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('they stay in English')
  })
})
