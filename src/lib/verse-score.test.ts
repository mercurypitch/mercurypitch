// ============================================================
// Verse score: the number, the best line, and whose voice it was
// ============================================================

import { describe, expect, it } from 'vitest'
import type { ComparisonPoint } from './mic-scoring'
import type { SungLine } from './verse-score'
import { scoreVerse } from './verse-score'

const LINES: SungLine[] = [
  { time: 10, words: ['Lay', 'and', 'put', 'your', 'soul', 'to', 'rest'] },
  { time: 15, words: ['I', 'will', 'keep', 'you', 'safe'] },
  { time: 20, words: [] },
  { time: 25, words: ['Sleep', 'little', 'one'] },
]

/** `count` verdicts from `time` on, at 30 a second, this far off in turn. */
const verdicts = (
  time: number,
  count: number,
  cents: readonly number[],
): ComparisonPoint[] =>
  Array.from({ length: count }, (_, i) => {
    const centsOff = cents[i % cents.length]
    return {
      time: time + i / 30,
      vocalNote: 'A4',
      micNote: 'A4',
      centsOff,
      inTolerance: Math.abs(centsOff) <= 50,
    }
  })

const ON_NOTE = [30, -22, 41, -35, 8]
const OFF = [180, -140]

describe('scoreVerse', () => {
  it('gives the share of the verse that was in tune, and the best line', () => {
    const points = [
      ...verdicts(10, 60, OFF),
      ...verdicts(15, 60, ON_NOTE),
      // The next verse: not this one's.
      ...verdicts(40, 90, OFF),
    ]
    expect(scoreVerse(points, LINES, 10, 30)).toEqual({
      heard: 'singer',
      accuracyPct: 50,
      bestLine: { text: 'I will keep you safe', accuracyPct: 100 },
    })
  })

  it('says nothing about a verse nobody sang', () => {
    expect(scoreVerse(verdicts(10, 59, ON_NOTE), LINES, 10, 30)).toEqual({
      heard: 'little',
    })
    expect(scoreVerse([], LINES, 10, 30)).toEqual({ heard: 'little' })
  })

  it('names no best line when only one was sung long enough', () => {
    const points = [...verdicts(10, 60, ON_NOTE), ...verdicts(15, 14, OFF)]
    expect(scoreVerse(points, LINES, 10, 30)).toMatchObject({
      heard: 'singer',
      bestLine: null,
    })
  })

  it('names no best line that is no better than the verse', () => {
    const points = [...verdicts(10, 60, ON_NOTE), ...verdicts(15, 60, ON_NOTE)]
    expect(scoreVerse(points, LINES, 10, 30)).toMatchObject({
      accuracyPct: 100,
      bestLine: null,
    })
  })

  it('counts a rest as part of the line before it', () => {
    const points = [...verdicts(10, 60, OFF), ...verdicts(20.5, 30, ON_NOTE)]
    expect(scoreVerse(points, LINES, 10, 30)).toMatchObject({
      bestLine: { text: 'I will keep you safe', accuracyPct: 100 },
    })
  })
})

describe('the song itself, heard from the speakers', () => {
  it('is no singer, however well it sings', () => {
    const song = verdicts(10, 100, [3, -4, 1, 14, -6, 2, 8, -18, 5, 220])
    expect(scoreVerse(song, LINES, 10, 30)).toEqual({ heard: 'song' })
  })

  it('is not taken for a very good singer', () => {
    // Half of what they sing lies within 10 cents.
    const singer = verdicts(10, 100, [3, -14, 8, 21, -9, -28, 2, 17, -6, 33])
    expect(scoreVerse(singer, LINES, 10, 30)).toMatchObject({
      heard: 'singer',
      accuracyPct: 100,
    })
  })

  it('is not read into a singer who is mostly off', () => {
    // A few hits, close ones, among a hundred misses.
    const singer = [...verdicts(10, 100, OFF), ...verdicts(15, 20, [2, -3])]
    expect(scoreVerse(singer, LINES, 10, 30)).toMatchObject({
      heard: 'singer',
      accuracyPct: 17,
    })
  })
})
