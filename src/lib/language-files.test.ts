// ============================================================
// Which of a build's files are there for another language
// ============================================================

import { describe, expect, it } from 'vitest'
import { languageFileName, languageFilesInUse } from './language-files'

describe('languageFileName', () => {
  it.each([
    ['/assets/i18n-es-app-B7XsCJoG.js', 'i18n-es-app'],
    ['/assets/i18n-hr-ear-quiz-AgJAcdH1.js', 'i18n-hr-ear-quiz'],
    // A hash may hold a dash of its own, and may be all small letters.
    ['/assets/i18n-de-base--sQ-J5Hx.js', 'i18n-de-base'],
    ['/assets/i18n-de-base-abcdefgh.js', 'i18n-de-base'],
    ['/assets/page-words-C6uCPQzw.js', 'page-words'],
    ['/assets/service-words-C6uCPQzw.js', 'service-words'],
    ['/assets/mark-table-AgJAcdH1.js', 'mark-table'],
    ['https://mercurypitch.com/assets/mark-table-AgJAcdH1.js', 'mark-table'],
  ])('names %s', (path, name) => {
    expect(languageFileName(path)).toBe(name)
  })

  it.each([
    // The layer itself is in every page's first paint, English or not.
    '/assets/i18n-C6uCPQzw.js',
    '/assets/index-C6uCPQzw.js',
    '/assets/i18n-es-app-B7XsCJoG.js.map',
    '/i18n-es-app-B7XsCJoG.js',
  ])('leaves %s to every language', (path) => {
    expect(languageFileName(path)).toBeUndefined()
  })
})

describe('languageFilesInUse', () => {
  const build = [
    '/assets/index-Newindex.js',
    '/assets/i18n-Newlayer.js',
    '/assets/page-words-Newwords.js',
    '/assets/i18n-es-app-Newspain.js',
    '/assets/i18n-de-app-Newgerma.js',
  ]

  it('is the new build’s own of the words a device has read, and of no other language', () => {
    expect(
      languageFilesInUse(
        [
          '/',
          '/assets/index-Oldindex.js',
          '/assets/i18n-Oldlayer.js',
          '/assets/page-words-Oldwords.js',
          '/assets/i18n-es-app-Oldspain.js',
        ],
        build,
      ),
    ).toEqual([
      '/assets/page-words-Newwords.js',
      '/assets/i18n-es-app-Newspain.js',
    ])
  })

  it('is nothing for somebody who read the app in English', () => {
    expect(
      languageFilesInUse(
        ['/', '/assets/index-Oldindex.js', '/assets/i18n-Oldlayer.js'],
        build,
      ),
    ).toEqual([])
  })
})
