// ============================================================
// Verse score: the number and the best line, for a singer and nobody else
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
    expect(scoreVerse(points, LINES, 10, 30, 0, 0.8)).toEqual({
      heard: 'singer',
      accuracyPct: 50,
      bestLine: { text: 'I will keep you safe', accuracyPct: 100 },
    })
  })

  it('says nothing about a verse nobody sang', () => {
    expect(
      scoreVerse(verdicts(10, 59, ON_NOTE), LINES, 10, 30, 0, 0.8),
    ).toEqual({
      heard: 'little',
    })
    expect(scoreVerse([], LINES, 10, 30, 0, 0.8)).toEqual({ heard: 'little' })
  })

  it('names no best line when only one was sung long enough', () => {
    const points = [...verdicts(10, 60, ON_NOTE), ...verdicts(15, 14, OFF)]
    expect(scoreVerse(points, LINES, 10, 30, 0, 0.8)).toMatchObject({
      heard: 'singer',
      bestLine: null,
    })
  })

  it('names no best line that is no better than the verse', () => {
    const points = [...verdicts(10, 60, ON_NOTE), ...verdicts(15, 60, ON_NOTE)]
    expect(scoreVerse(points, LINES, 10, 30, 0, 0.8)).toMatchObject({
      accuracyPct: 100,
      bestLine: null,
    })
  })

  it('counts a rest as part of the line before it', () => {
    const points = [...verdicts(10, 60, OFF), ...verdicts(20.5, 30, ON_NOTE)]
    expect(scoreVerse(points, LINES, 10, 30, 0, 0.8)).toMatchObject({
      bestLine: { text: 'I will keep you safe', accuracyPct: 100 },
    })
  })
})

describe('the song itself, heard from the speakers', () => {
  // Half of what is on the note is dead on, and a fifth is off it altogether.
  const song = verdicts(10, 100, [3, -4, 12, -22, 1, 31, -8, 17, 240, -180])

  it('is no singer, however well it sings', () => {
    expect(scoreVerse(song, LINES, 10, 30, 0.6, 0.8)).toEqual({ heard: 'song' })
  })

  it('is nobody either with the artist off, when little of it is right', () => {
    const band = verdicts(10, 100, [180, -140, 26, -90, 150])
    expect(scoreVerse(band, LINES, 10, 30, 0.6, 0)).toEqual({ heard: 'song' })
    expect(scoreVerse(band, LINES, 10, 30, 0.6, 0.8)).toMatchObject({
      heard: 'singer',
      accuracyPct: 20,
    })
  })

  it('is told by its rests from somebody in headphones', () => {
    expect(scoreVerse(song, LINES, 10, 30, 0, 0.8)).toMatchObject({
      heard: 'singer',
      accuracyPct: 80,
    })
  })

  it('is looked for in the verse alone', () => {
    const points = [...verdicts(10, 100, ON_NOTE), ...verdicts(40, 400, [2])]
    expect(scoreVerse(points, LINES, 10, 30, 0.6, 0.8)).toMatchObject({
      heard: 'singer',
    })
  })
})
