// ============================================================
// Word times and a song's lyrics — which words to send, and what comes of the answer
// ============================================================
//
// The studio times the words of a song's own lyrics on its separated voice
// (word-times-contract.ts). Here the lyrics become the lines it is sent, and
// its answer one more version of them, beside the ones that are there.
//
// What the answer may not do:
//   * Move a line it is not sure of. Where the lyrics had line times, such a
//     line keeps its own, and its words are spread over it as before.
//   * Count at all when it is sure of less than half the lines: the lyrics
//     are then another song's, or another version of this one.
//   * Go on other words than it was made for. A line more or a word less, and
//     there is no version.
//
// Pure. Tests: src/tests/word-times-lyrics.test.ts

import type { WordTimingsMap } from '@/features/stem-mixer/types'
import { buildCanonicalEntries } from './canonical-lrc'
import { formatTimeLrc, stampedLrcLine } from './lrc-generator'
import { pastedLines } from './lyrics-automap'
import { parseLrcFile } from './lyrics-service'
import type { LyricsVersion } from './lyrics-versions'
import type { LyricsLines, WordTimesLine } from './word-times-contract'

export interface LyricsText {
  readonly text: string
  readonly format: 'txt' | 'lrc'
}

/** Under this share of lines the answer is sure of, it is not used. */
export const LEAST_SURE_SHARE = 0.5

/** A line of the lyrics: sung, or a rest the author wrote in. */
interface Row {
  /** Its words; none for a rest. */
  readonly words: readonly string[]
  /** When the lyrics themselves say it starts, in seconds. */
  readonly at?: number
}

const wordsIn = (text: string): string[] =>
  text.split(/\s+/).filter((word) => word !== '')

function rowsOf({ text, format }: LyricsText): Row[] {
  if (format === 'txt') {
    return pastedLines(text).map((line) => ({ words: wordsIn(line.text) }))
  }
  return buildCanonicalEntries(parseLrcFile(text))
    .filter((entry) => entry.lrcIndex >= 0)
    .filter(({ type, words }) => {
      // "[Chorus]" on a line of its own is not sung here either.
      return type === 'rest' || pastedLines(words.join(' ')).length > 0
    })
    .map(({ type, words, time }) => ({
      words: type === 'rest' ? [] : words,
      at: time,
    }))
}

const isSung = (row: Row): boolean => row.words.length > 0

/** The lines to send, a rest and a section label left out. */
export function sungLines(lyrics: LyricsText): LyricsLines {
  return rowsOf(lyrics)
    .filter(isSung)
    .map((row) => row.words)
}

/** Whether the lyrics came with a time for each word: nothing to find out. */
export function haveWordTimes({ text, format }: LyricsText): boolean {
  return (
    format === 'lrc' &&
    buildCanonicalEntries(parseLrcFile(text)).some(
      (entry) => entry.wordTimes !== undefined,
    )
  )
}

interface Placed {
  readonly words: readonly string[]
  readonly start: number
  /** When its last word starts, as far as it is known. */
  readonly last: number
  readonly timed?: WordTimesLine
}

/**
 * Where each row goes. A line the answer is sure of goes where it says. One
 * it is not sure of keeps its own time when that lies between its
 * neighbours, and takes the answer's otherwise; lyrics without times have
 * only the answer's. No row starts before the one above it: an LRC file is
 * read in order of time, and a line out of turn would be sung out of turn.
 */
function place(
  rows: readonly Row[],
  lines: readonly WordTimesLine[],
): Placed[] {
  const answers = lines.values()
  const answered = rows.map((row) =>
    isSung(row) ? (answers.next().value as WordTimesLine) : undefined,
  )
  const nextSure: number[] = []
  let ahead = Infinity
  for (let i = rows.length - 1; i >= 0; i--) {
    nextSure[i] = ahead
    const line = answered[i]
    if (line?.sure === true) ahead = line.s[0]
  }

  const placed: Placed[] = []
  let now = 0
  rows.forEach(({ words, at }, i) => {
    const line = answered[i]
    const ownFits = at !== undefined && at >= now && at < nextSure[i]
    if (line === undefined) {
      // A rest that no longer lies between its lines has nothing to count.
      if (!ownFits) return
      placed.push({ words, start: at, last: at })
      now = at
      return
    }
    if (!line.sure && ownFits) {
      placed.push({ words, start: at, last: at })
      now = at
      return
    }
    const s = line.s.map((time) => Math.max(time, now))
    const e = line.e.map((time, j) => Math.max(time, s[j]))
    const last = s[s.length - 1]
    placed.push({ words, start: s[0], last, timed: { ...line, s, e } })
    now = last
  })
  return placed
}

/**
 * The lyrics with the answer's times, as a version to keep beside them; null
 * when the answer is not for these lyrics or not good enough to use.
 */
export function wordTimesVersion(
  lyrics: LyricsText,
  lines: readonly WordTimesLine[],
  createdAt: number,
): LyricsVersion | null {
  const rows = rowsOf(lyrics)
  const sung = rows.filter(isSung)
  const sameWords =
    sung.length > 0 &&
    sung.length === lines.length &&
    sung.every((row, i) => row.words.length === lines[i].s.length)
  if (!sameWords) return null
  const sure = lines.filter((line) => line.sure).length
  if (sure < lines.length * LEAST_SURE_SHARE) return null

  const wordTimings: WordTimingsMap = {}
  const wordEndTimings: WordTimingsMap = {}
  const text = place(rows, lines)
    .map(({ words, start, timed }, i) => {
      if (words.length === 0) return `[${formatTimeLrc(start)}] ~Rest~`
      if (timed === undefined) {
        return `[${formatTimeLrc(start)}] ${words.join(' ')}`
      }
      wordTimings[i] = [...timed.s]
      wordEndTimings[i] = [...timed.e]
      return stampedLrcLine(words, timed.s, start)
    })
    .join('\n')
  return { kind: 'word-times', text, wordTimings, wordEndTimings, createdAt }
}
