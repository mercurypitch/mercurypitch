// ============================================================
// Word times contract — which lyrics a job takes, and what counts as times
// ============================================================

import { describe, expect, it } from 'vitest'
import { areLyricsLines, LYRICS_FIELD, lyricsForStem, MAX_LYRICS_LINES, MAX_LYRICS_WORDS, MAX_WORD_LENGTH, parseLyricsLines, readWordTimes, } from '@/lib/word-times-contract'

const LINES = [
  ['de', 'bo'],
  ['ka', 'mi', 'tra'],
]

describe('the lyrics a job takes', () => {
  it('reads the lines of words in the form field', () => {
    expect(parseLyricsLines(JSON.stringify(LINES))).toEqual(LINES)
  })

  it.each([
    ['nothing', null],
    ['an empty field', ''],
    ['no JSON', 'de bo'],
    ['a text', '"de bo"'],
    ['lines that are text', '["de bo"]'],
    ['a word that is a number', '[["de", 3]]'],
    ['an empty word', '[["de", ""]]'],
    ['no words at all', '[[], []]'],
  ])('leaves out %s', (_what, field) => {
    expect(parseLyricsLines(field)).toBeUndefined()
  })

  it('reads them for the song itself, not for a stem of an earlier job', () => {
    const form = new FormData()
    form.set(LYRICS_FIELD, JSON.stringify(LINES))
    expect(lyricsForStem(form, undefined)).toEqual(LINES)
    expect(lyricsForStem(form, 'original')).toEqual(LINES)
    expect(lyricsForStem(form, 'instrumental')).toBeUndefined()
    expect(lyricsForStem(new FormData(), 'original')).toBeUndefined()
  })

  it('leaves out what is over a limit, and takes what is just under', () => {
    const word = 'a'.repeat(MAX_WORD_LENGTH)
    expect(areLyricsLines([[word]])).toBe(true)
    expect(areLyricsLines([[`${word}a`]])).toBe(false)
    const lines = Array.from({ length: MAX_LYRICS_LINES }, () => ['de'])
    expect(areLyricsLines(lines)).toBe(true)
    expect(areLyricsLines([...lines, ['de']])).toBe(false)
    const words = Array.from({ length: MAX_LYRICS_WORDS }, () => 'de')
    expect(areLyricsLines([words])).toBe(true)
    expect(areLyricsLines([words, ['de']])).toBe(false)
  })

  it('counts bytes, not letters: the job has room for only so many', () => {
    const long = (letter: string) => [
      Array.from({ length: 700 }, () => letter.repeat(MAX_WORD_LENGTH)),
    ]
    expect(areLyricsLines(long('a'))).toBe(true)
    expect(areLyricsLines(long('ж'))).toBe(false)
  })
})

describe('the times a job brings back', () => {
  const line = { s: [1, 1.5], e: [1.4, 2], score: 0.8, sure: true }

  it('reads the lines, and nothing else of them', () => {
    const lines = [{ ...line, text: 'de bo' }]
    expect(readWordTimes({ lines, more: 1 })).toEqual([line])
  })

  it.each([
    ['nothing', undefined],
    ['a worker that could not', { error: 'took-too-long' }],
    ['no lines', { lines: [] }],
    ['a word without an end', { lines: [{ ...line, e: [1.4] }] }],
    ['a time that is text', { lines: [{ ...line, s: ['1', 1.5] }] }],
    ['a time before the song', { lines: [{ ...line, s: [-1, 1.5] }] }],
    ['a line without its score', { lines: [{ ...line, score: undefined }] }],
    ['one broken line among good ones', { lines: [line, null] }],
  ])('reads no times from %s', (_what, value) => {
    expect(readWordTimes(value)).toBeUndefined()
  })
})
