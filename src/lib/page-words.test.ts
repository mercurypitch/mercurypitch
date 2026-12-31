// ============================================================
// What comes with a page's language, and what a missing file leaves
// ============================================================
//
// A unit test has no build, so the page's words are the catalogs of the
// surfaces that a test has imported before it asks (page-word-files.ts). The
// files a build cuts are tools/page-words.test.ts's. A catalog registers when
// its file is read, once, so each test reads everything fresh.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as PageWordFiles from './page-word-files'

/** The modules of one page that has just opened. */
async function page() {
  const { STALE_BUILD } = await import('@/components/stale-build.messages')
  const { MESSAGES } = await import('@/components/stale-build.messages.es')
  return {
    ...(await import('./page-words')),
    ...(await import('./i18n/locale')),
    ...(await import('./no-answer-copy')),
    title: () => STALE_BUILD.ready,
    spanishTitle: MESSAGES.ready,
  }
}

beforeEach(() => {
  vi.resetModules()
  document.title = 'Ear Quiz'
  document.documentElement.lang = 'en'
})

afterEach(() => {
  vi.doUnmock('./page-word-files')
  vi.doUnmock('./mark-table')
  vi.doUnmock('./service-words')
})

describe('showPageIn', () => {
  it('shows the page, its title and its lang attribute in the language', async () => {
    const { showPageIn, appLocale, title, spanishTitle } = await page()

    await showPageIn('ear-quiz', 'es', title)

    expect(appLocale()).toBe('es')
    expect(document.documentElement.lang).toBe('es')
    expect(document.title).toBe(spanishTitle)
  })

  it('keeps the document’s title where the page has no message for it', async () => {
    const { showPageIn } = await page()

    await showPageIn('ear-quiz', 'es')

    expect(document.title).toBe('Ear Quiz')
  })

  it('brings the services’ words, with no window open', async () => {
    const { showPageIn, failureLine, NO_ANSWER_TEXT } = await page()
    await import('./account-errors.messages')
    const offline = new TypeError('Failed to fetch')
    const inEnglish = failureLine(offline)

    await showPageIn('ear-quiz', 'es')

    expect(inEnglish).toBe(NO_ANSWER_TEXT)
    expect(failureLine(offline)).toMatch(/conexión/u)
  })

  it('brings the names of the badges, which the server sends in English', async () => {
    const { showPageIn } = await page()
    const { markName } = await import('./mark-words')
    await import('./badges.messages')
    const inEnglish = markName('First Victory')

    await showPageIn('ear-quiz', 'es')

    expect(inEnglish).toBe('First Victory')
    expect(markName('First Victory')).toBe('Primera victoria')
  })

  it.each([
    [
      'its words',
      './page-word-files',
      (): Partial<typeof PageWordFiles> => ({
        loadPageWords: () => Promise.reject(new Error('Failed to fetch')),
      }),
    ],
    [
      'the marks’ table',
      './mark-table',
      () => {
        throw new Error('Failed to fetch')
      },
    ],
    [
      'the services’ words',
      './service-words',
      () => {
        throw new Error('Failed to fetch')
      },
    ],
  ])('leaves the page as it is without %s', async (_, file, missing) => {
    vi.doMock(file, missing)
    const { showPageIn, appLocale, title } = await page()

    await expect(showPageIn('ear-quiz', 'es', title)).rejects.toThrow()

    expect(appLocale()).toBe('en')
    expect(document.documentElement.lang).toBe('en')
    expect(document.title).toBe('Ear Quiz')
  })
})
