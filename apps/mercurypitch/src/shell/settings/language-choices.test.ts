// ============================================================
// Which build has a Language row, and what its rows say
// ============================================================
//
// Read against the table itself (store-contents.mjs): each column, with the
// Developer screen and without it, as a build compiles its languages, and
// the Language row as each config compiles it in (`__LANGUAGE_CHOICE__`,
// from scripts/vite-i18n-languages.mjs `offersLanguageChoice`).

import { describe, expect, it } from 'vitest'
import type { Locale } from '@/lib/i18n/locale'
import { offersLanguageChoice } from '../../../../../scripts/vite-i18n-languages.mjs'
// @ts-expect-error -- a plain .mjs module with no types, shared with the Vite
// config and with scripts/assert-bundle.mjs.
import { completeLocales, shippedLocales } from '../../../store-contents.mjs'
import { languageName, languageRows, offeredLanguages, } from './language-choices'

const shipped = (contents: 'store' | 'all', developer: boolean): Locale[] =>
  shippedLocales(contents, developer) as Locale[]
const complete = (): Locale[] => completeLocales() as Locale[]

describe('the Language row', () => {
  it('is in every build of the store column, with the Developer screen or without', () => {
    expect([
      offersLanguageChoice(shipped('store', false)),
      offersLanguageChoice(shipped('store', true)),
    ]).toEqual([true, true])
  })

  it('is in no build that offers English alone, the pseudo-language beside it or not', () => {
    expect([
      offersLanguageChoice(['en']),
      offersLanguageChoice(['en', 'en-XA']),
    ]).toEqual([false, false])
  })

  it('is in every build of the column being translated', () => {
    expect([
      offersLanguageChoice(shipped('all', false)),
      offersLanguageChoice(shipped('all', true)),
    ]).toEqual([true, true])
  })

  it('never counts the pseudo-language as a language to offer', () => {
    expect(offeredLanguages(['en', 'es', 'en-XA'])).toEqual(['en', 'es'])
  })
})

describe('the rows of the Language screen', () => {
  it('are English, Spanish, German, French and Italian in the store build, with nothing to mark', () => {
    const rows = languageRows('en', shipped('store', false), complete())

    expect(rows.map((row) => [row.id, row.label, row.sub])).toEqual([
      ['device', 'Match this phone (English)', undefined],
      ['en', 'English', undefined],
      ['es', 'Español', undefined],
      ['de', 'Deutsch', undefined],
      ['fr', 'Français', undefined],
      ['it', 'Italiano', undefined],
    ])
  })

  // A made-up column: the table may have no language in the works.
  it('mark a language that is still being translated as in progress', () => {
    const rows = languageRows(
      'en',
      ['en', 'es', 'fr', 'hr'],
      ['en', 'es', 'fr'],
    )

    expect(rows.map((row) => [row.id, row.label, row.sub])).toEqual([
      ['device', 'Match this phone (English)', undefined],
      ['en', 'English', undefined],
      ['es', 'Español', undefined],
      ['fr', 'Français', undefined],
      [
        'hr',
        'Hrvatski',
        'Translation in progress. Some screens are still in English.',
      ],
    ])
  })

  it('mark nothing once a language is complete', () => {
    const rows = languageRows('es', ['en', 'es'], ['en', 'es'])

    expect(rows.map((row) => [row.label, row.sub])).toEqual([
      ['Match this phone (Español)', undefined],
      ['English', undefined],
      ['Español', undefined],
    ])
  })

  it('name the pseudo-language for what it is', () => {
    expect(languageName('en-XA')).toBe('Pseudo-language')
    expect(languageName('hr')).toBe('Hrvatski')
  })
})
