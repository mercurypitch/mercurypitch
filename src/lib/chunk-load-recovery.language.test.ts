// ============================================================
// A language file that does not load: no reason to load the app again
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installChunkLoadRecovery } from './chunk-load-recovery'

const page = vi.hoisted(() => ({ waitsForWords: true }))

vi.mock('./i18n/page-language', () => ({
  PAGES_IN_LANGUAGES: true,
  pageWordsUnderway: () => page.waitsForWords,
}))

const reload = vi.fn()
let target: EventTarget
let dispose: () => void

/** Vite's report of a file that did not load, with the browser's own words. */
function missing(message: string): void {
  target.dispatchEvent(
    Object.assign(new Event('vite:preloadError', { cancelable: true }), {
      payload: new TypeError(message),
    }),
  )
}

const chrome = (file: string): string =>
  `Failed to fetch dynamically imported module: https://mercurypitch.com/assets/${file}`

beforeEach(() => {
  page.waitsForWords = true
  sessionStorage.clear()
  target = new EventTarget()
  dispose = installChunkLoadRecovery({ target, reload })
})

afterEach(() => {
  dispose()
  reload.mockClear()
})

describe('chunk-load recovery on a page that waits for its language', () => {
  it.each([
    ['a file of words', chrome('i18n-es-app-B7XsCJoG.js')],
    ['the module that shows a language', chrome('page-words-C6uCPQzw.js')],
    ['the services’ words', chrome('service-words-B7XsCJoG.js')],
    ['the marks’ table', chrome('mark-table-AgJAcdH1.js')],
    ['a file Safari does not name', 'Importing a module script failed.'],
  ])('leaves the page alone, in English, without %s', (_, message) => {
    missing(message)

    expect(reload).not.toHaveBeenCalled()
  })

  it('still loads the app again for a part of the app itself', () => {
    missing(chrome('SettingsPanel-CFYaI5YJ.js'))

    expect(reload).toHaveBeenCalledOnce()
  })

  it('loads the app again for anything once the words are there', () => {
    page.waitsForWords = false

    missing('Importing a module script failed.')

    expect(reload).toHaveBeenCalledOnce()
  })
})
