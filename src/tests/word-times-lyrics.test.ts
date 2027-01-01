// ============================================================
// Word times and a song's lyrics — the lines sent, and the version that comes of the answer
// ============================================================

import { describe, expect, it } from 'vitest'
import { buildCanonicalEntries } from '@/lib/canonical-lrc'
import { parseLrcFile } from '@/lib/lyrics-service'
import type { WordTimesLine } from '@/lib/word-times-contract'
import type { LyricsText } from '@/lib/word-times-lyrics'
import { haveWordTimes, sungLines, wordTimesVersion, } from '@/lib/word-times-lyrics'

const txt = (text: string): LyricsText => ({ text, format: 'txt' })
const lrc = (...lines: string[]): LyricsText => ({
  text: lines.join('\n'),
  format: 'lrc',
})

/** A line of the answer whose words start at `s`, each 0.2 s long. */
const at = (s: number[], sure = true): WordTimesLine => ({
  s,
  e: s.map((time) => time + 0.2),
  score: sure ? 0.9 : 0.1,
  sure,
})

/** The version as the mixer reads it: each row's text, start and words. */
function read(lyrics: LyricsText, lines: WordTimesLine[]) {
  const version = wordTimesVersion(lyrics, lines, 1)
  if (version === null) return null
  const entries = buildCanonicalEntries(parseLrcFile(version.text))
  return entries
    .filter((entry) => entry.lrcIndex >= 0)
    .map(({ text, time, lrcIndex }) => ({
      text,
      time,
      words: version.wordTimings?.[lrcIndex],
      ends: version.wordEndTimings?.[lrcIndex],
    }))
}

describe('the lines sent', () => {
  it('sends the words of plain lyrics, without labels and blank lines', () => {
    const lyrics = txt('[Verse 1]\nDe bo,  ka\n\nChorus:\nmi tra!\n')
    expect(sungLines(lyrics)).toEqual([
      ['De', 'bo,', 'ka'],
      ['mi', 'tra!'],
    ])
  })

  it('sends the words of timed lyrics, without tags, rests and labels', () => {
    const lyrics = lrc(
      '[ar:Nobody]',
      '[00:01.00]De bo',
      '[00:05.00]~Rest~',
      '[00:08.00][Chorus]',
      '[00:09.00]ka mi',
    )
    expect(sungLines(lyrics)).toEqual([
      ['De', 'bo'],
      ['ka', 'mi'],
    ])
  })

  it('knows lyrics that have a time for each word', () => {
    expect(haveWordTimes(lrc('[00:01.00]De [00:01.50]bo'))).toBe(true)
    expect(haveWordTimes(lrc('[00:01.00]De bo'))).toBe(false)
    expect(haveWordTimes(txt('De bo'))).toBe(false)
  })
})

describe('the version that comes of the answer', () => {
  it('times each word of plain lyrics, start and end', () => {
    expect(read(txt('De bo\nka'), [at([1, 1.5]), at([4])])).toEqual([
      { text: 'De bo', time: 1, words: [1, 1.5], ends: [1.2, 1.7] },
      { text: 'ka', time: 4, words: [4], ends: [4.2] },
    ])
  })

  it('moves a line it is sure of, and leaves one it is not with its own time', () => {
    const lyrics = lrc('[00:02.00]De bo', '[00:06.00]ka mi', '[00:09.00]tra')
    const lines = [at([1, 1.5]), at([7, 7.5], false), at([9.5])]
    expect(read(lyrics, lines)).toEqual([
      { text: 'De bo', time: 1, words: [1, 1.5], ends: [1.2, 1.7] },
      { text: 'ka mi', time: 6, words: undefined, ends: undefined },
      { text: 'tra', time: 9.5, words: [9.5], ends: [9.7] },
    ])
  })

  it('takes its time for an unsure line whose own is out of turn', () => {
    // The file is ten seconds late: its second line would come after the third.
    const lyrics = lrc('[00:11.00]De', '[00:14.00]bo', '[00:17.00]ka')
    const rows = read(lyrics, [at([1]), at([4], false), at([7])])
    expect(rows?.map((row) => [row.text, row.time])).toEqual([
      ['De', 1],
      ['bo', 4],
      ['ka', 7],
    ])
  })

  it('keeps the lines in order whatever the two times say', () => {
    const lyrics = lrc(
      '[00:20.00]De',
      '[00:05.00]bo',
      '[00:06.00]ka',
      '[00:11.00]mi',
      '[00:12.00]tra',
    )
    // Read in order of time: bo, ka, mi, tra, De. "ka" keeps its own 6.00,
    // and the answer for "mi" lies before that.
    const lines = [
      at([1]),
      at([9], false),
      at([5.5], false),
      at([10]),
      at([12]),
    ]
    const rows = read(lyrics, lines)
    expect(rows?.map((row) => row.text)).toEqual([
      'bo',
      'ka',
      'mi',
      'tra',
      'De',
    ])
    const times = rows?.map((row) => row.time) ?? []
    expect(times).toEqual([1, 6, 6, 10, 12])
  })

  it('keeps a rest between its lines, and drops one with no room left', () => {
    const lyrics = lrc(
      '[00:02.00]De bo',
      '[00:05.00]~Rest~',
      '[00:20.00]ka',
      '[00:22.00]~Rest~',
      '[00:23.00]mi',
    )
    const rows = read(lyrics, [at([2, 2.5]), at([20]), at([21.5])])
    expect(rows?.map((row) => [row.text, row.time])).toEqual([
      ['De bo', 2],
      ['~Rest~', 5],
      ['ka', 20],
      ['mi', 21.5],
    ])
  })

  it('is none when the words are not the ones that were sent', () => {
    const lines = [at([1, 1.5]), at([4])]
    expect(read(txt('De bo\nka'), lines)).not.toBeNull()
    expect(read(txt('De bo'), lines)).toBeNull()
    expect(read(txt('De bo ka\nmi'), lines)).toBeNull()
  })

  it('is none when most lines do not fit the singing', () => {
    const lyrics = txt('De\nbo\nka')
    const one = [at([1]), at([2], false), at([3], false)]
    const two = [at([1]), at([2]), at([3], false)]
    expect(read(lyrics, one)).toBeNull()
    expect(read(lyrics, two)).not.toBeNull()
  })
})
