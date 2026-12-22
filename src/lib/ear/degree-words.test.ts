// How a degree is written: its syllable where the language names degrees by
// syllable, its number alone where Do Re Mi are the notes themselves.

import { describe, expect, it } from 'vitest'
import type { Locale } from '@/lib/i18n/locale'
import { PLANNED_LOCALES, PSEUDO_LOCALE } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import { degreeInFull, degreesBySyllable, degreeWord, ladderNumber, numberAndSyllable, numberInFull, phraseWords, scaleDegreeWord, songDegreeWord, songPhraseWords, syllableUnder, } from './degree-words'

/** Every form of a degree and of a phrase, as `locale` writes it. */
const written = (locale: Locale): Record<string, string | undefined> =>
  withLocale(locale, () => ({
    word: degreeWord('Te', '♭7'),
    under: syllableUnder('Te'),
    inFull: degreeInFull('Te', '♭7'),
    numberFirst: numberInFull('Te', '♭7'),
    sideBySide: numberAndSyllable('Te', '♭7'),
    scale: [1, 2, 3, 4, 5, 6, 7, 8].map(scaleDegreeWord).join(' · '),
    ladder: [1, 2, 3, 4, 5, 6, 7, 8].map(ladderNumber).join(' · '),
    phrase: phraseWords([1, 3, 5, 8]),
    majorSong: songPhraseWords([1, 3, 6, 7], 'major'),
    minorSong: songPhraseWords([1, 3, 6, 7], 'minor'),
    minorThird: songDegreeWord(3, 'minor'),
  }))

const BY_SYLLABLE = {
  word: 'Te',
  under: 'Te',
  inFull: 'Te (♭7)',
  numberFirst: '♭7 (Te)',
  sideBySide: '♭7 Te',
  scale: 'Do · Re · Mi · Fa · Sol · La · Ti · Do′',
  // Over its syllable, Do′: home again, an octave up.
  ladder: '1 · 2 · 3 · 4 · 5 · 6 · 7 · 1′',
  phrase: 'Do Mi Sol Do′',
  majorSong: 'Do Mi La Ti',
  minorSong: 'Do Me Le Te',
  minorThird: 'Me',
}

const BY_NUMBER = {
  word: '♭7',
  under: undefined,
  inFull: '♭7',
  numberFirst: '♭7',
  sideBySide: '♭7',
  scale: '1 · 2 · 3 · 4 · 5 · 6 · 7 · 8',
  // What the scale's words call it, so a pad and its verdict agree.
  ladder: '1 · 2 · 3 · 4 · 5 · 6 · 7 · 8',
  // No-break spaces: a phrase of numbers is never cut in two by a line.
  phrase: '1\u00a03\u00a05\u00a08',
  majorSong: '1\u00a03\u00a06\u00a07',
  minorSong: '1\u00a03\u00a06\u00a07',
  minorThird: '3',
}

describe('a degree of the scale', () => {
  it('is its syllable in English, with its number beside it', () => {
    expect(degreesBySyllable()).toBe(true)
    expect(written('en')).toEqual(BY_SYLLABLE)
  })

  it('is its number alone in Spanish, where Mi is the note E', () => {
    expect(withLocale('es', degreesBySyllable)).toBe(false)
    expect(written('es')).toEqual(BY_NUMBER)
  })

  it('is its number in French and Italian too, and its syllable in every other language', () => {
    const numbered = PLANNED_LOCALES.filter(
      (locale) => !withLocale(locale, degreesBySyllable),
    )

    expect(numbered).toEqual(['es', 'fr', 'it'])
    for (const locale of numbered) expect(written(locale)).toEqual(BY_NUMBER)
    for (const locale of ['de', 'hr', PSEUDO_LOCALE] as const) {
      expect(written(locale)).toEqual(BY_SYLLABLE)
    }
  })
})
