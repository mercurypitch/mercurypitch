// ============================================================
// A lesson's set in the pseudo-language: nothing left in English
// ============================================================
//
// Every word a lesson's set says comes through the language layer
// (subsets.messages.ts): the list's last join, the line with its two
// counts in words or in digits, Subdivide's with its meters, and the
// rating's line. The answers themselves are the drill's (intervals,
// degrees, chords, meters) and pass as values inside the message.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { listWords, subsetLine, subsetRatingLine } from './subsets'

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

beforeEach(() => {
  setAppLocale('en-XA')
})

afterEach(() => {
  setAppLocale('en')
})

/** The text a string makes, swept as the page would show it. */
function swept(text: string): string[] {
  const probe = document.createElement('p')
  probe.textContent = text
  return plainEnglish(probe)
}

/** `count` sample answers, as a set names them. */
const answers = (count: number): string[] =>
  Array.from({ length: count }, (_, i) => `a${i + 1}`)

describe("a lesson's set in the pseudo-language", () => {
  it('says every count a set can ask in a sentence of its own', () => {
    const lines = [
      ...[2, 3, 4, 5].map((count) => subsetLine(answers(count), 6)),
      ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((count) =>
        subsetLine(answers(count), 12),
      ),
      ...[2, 3, 4, 5].map((count) => subsetLine(answers(count), 5, 'metres')),
      subsetLine(answers(16), 20),
      subsetLine(answers(16), 20, 'metres'),
    ]

    for (const line of lines) {
      expect(line).toMatch(PSEUDO)
      expect(line).not.toMatch(/\{\w+\}/u)
      expect(swept(line), line).toEqual([])
    }
  })

  it('joins a list with either conjunction, and says the rating is apart', () => {
    for (const line of [
      listWords(['P4', 'P5']),
      listWords(['triplets', 'sixteenths'], 'or'),
      subsetRatingLine('Leap'),
    ]) {
      expect(line).toMatch(PSEUDO)
      expect(swept(line), line).toEqual([])
    }
    // One answer is no list: it stands as the drill wrote it.
    expect(listWords(['P4'])).toBe('P4')
  })
})
