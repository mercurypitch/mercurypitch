// ============================================================
// Why a song of the singer's own sits out: counted, and said
// ============================================================
//
// A read that finds fewer entries than a song needs to play
// (OWN_SONG_MIN_ENTRIES) keeps why, counted (`leftOutOf`), and the "i" on
// its row in the Songs sheet says it in plain words (`leftOutWords`): how
// many lines were looked at, and what kept each from being a place to come
// in. The counts are the read's own reasons (entry-rules.ts, `judgeLine`),
// the ones its log tells. The words are first-note-songs.messages.ts's.

import { OWN_SONG_MIN_ENTRIES } from './first-note-rules'
import { FIRST_NOTE_SONGS_COPY } from './first-note-songs.messages'

/** Why a line that was read is not an entry. */
export type LeftKind = 'unsteady' | 'late' | 'disagree' | 'offKey' | 'farOff'

/** Why a song gave too few entries, counted. */
export interface LeftOut {
  /** The lines looked at. */
  readonly lines: number
  /** Lines with too little breath before them to come in after. */
  readonly breathless: number
  /** Lines read that are not entries, by why. */
  readonly left: Readonly<Partial<Record<LeftKind, number>>>
}

const KINDS: ReadonlyArray<readonly [RegExp, LeftKind]> = [
  [/no steady note/u, 'unsteady'],
  [/settles/u, 'late'],
  [/notes /u, 'disagree'],
  [/cents off/u, 'offKey'],
  [/far from/u, 'farOff'],
]

/** The kind of a read's reason for leaving a line ("31.20 no steady note"); null for another. */
export function leftKind(why: string): LeftKind | null {
  return KINDS.find(([match]) => match.test(why))?.[1] ?? null
}

/** A read's reasons counted (own-song-read.ts, OwnSongRead). */
export function leftOutOf(read: {
  readonly lines?: number
  readonly breathless?: number
  readonly dropped: readonly string[]
}): LeftOut {
  const left: Partial<Record<LeftKind, number>> = {}
  for (const why of read.dropped) {
    const kind = leftKind(why)
    if (kind !== null) left[kind] = (left[kind] ?? 0) + 1
  }
  return { lines: read.lines ?? 0, breathless: read.breathless ?? 0, left }
}

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0

/** Is `value` a LeftOut, as kept on the phone? */
export function isLeftOut(value: unknown): value is LeftOut {
  if (typeof value !== 'object' || value === null) return false
  const out = value as Record<string, unknown>
  return (
    isCount(out.lines) &&
    isCount(out.breathless) &&
    typeof out.left === 'object' &&
    out.left !== null &&
    Object.values(out.left).every(isCount)
  )
}

const LEFT_ORDER: readonly LeftKind[] = [
  'unsteady',
  'late',
  'disagree',
  'offKey',
  'farOff',
]

/** Why a song sits out, as the Songs sheet's "i" says it. */
export interface LeftOutWords {
  /** What was found, against what a song needs. */
  readonly head: string
  /** What kept the other lines out, one a line, the most common first. */
  readonly reasons: readonly string[]
  /** What makes a song work. */
  readonly tip: string
}

/** Why a song that found `entries` sits out, in plain words. */
export function leftOutWords(why: LeftOut, entries: number): LeftOutWords {
  const words = FIRST_NOTE_SONGS_COPY
  const tip = words.whyTip
  if (why.lines === 0) {
    return { head: words.whyNoNotes, reasons: [], tip }
  }
  const lines = words.lines(why.lines)
  const min = OWN_SONG_MIN_ENTRIES
  const head =
    entries === 0
      ? words.whyNone({ lines, min })
      : words.whySome(entries, { lines, min })
  const reasons: Array<{ count: number; words: string }> = []
  if (why.breathless > 0) {
    reasons.push({
      count: why.breathless,
      words: words.breathless(why.breathless),
    })
  }
  for (const kind of LEFT_ORDER) {
    const count = why.left[kind] ?? 0
    if (count === 0) continue
    reasons.push({ count, words: words[kind](count) })
  }
  return {
    head,
    // The most common first; a tie keeps the order above.
    reasons: reasons
      .map((reason, i) => ({ ...reason, i }))
      .sort((a, b) => b.count - a.count || a.i - b.i)
      .map((reason) => reason.words),
    tip,
  }
}
