// ============================================================
// Verse score: how one stretch of a song was sung
// ============================================================
//
// From the verdicts on its frames (heard-run.ts) to what a card can say after
// a verse: how much of it was in tune, and the line that went best.
//
// It says nothing when too little was sung, and it never takes the song for
// the singer. Without headphones the microphone hears the artist from the
// speakers: a visitor who sang nothing came to 86 to 99% on Karaoke Night's
// example songs through a small speaker (simulated from their stems,
// 23 Dec 2026). What gives the song away is how exact it is. Of the frames on
// their note, 61 to 80% lay within 10 cents of the artist, every glide and
// vibrato with them. A simulated singer who strays 20 cents, closer than
// anyone follows another voice, has 56 at most, and one who strays 35 has 43.

import type { ComparisonPoint } from './mic-scoring'
import { computeScore } from './mic-scoring'

/** A line of the lyrics: when it starts, and its words (a rest has none). */
export interface SungLine {
  time: number
  words: readonly string[]
}

export type VerseScore =
  | {
      heard: 'singer'
      accuracyPct: number
      /** Null when there is no line that stands out to name. */
      bestLine: { text: string; accuracyPct: number } | null
    }
  /** The microphone heard the song's own voice, from the speakers. */
  | { heard: 'song' }
  /** Too little was sung to say. */
  | { heard: 'little' }

/** Verdicts a verse needs: about two seconds of singing. */
export const ENOUGH_FOR_VERSE = 60
/** And a line, before it can be the best one: half a second. */
export const ENOUGH_FOR_LINE = 15

const SAME_VOICE_CENTS = 10
const SAME_VOICE_SHARE = 0.6

function isTheSong(points: readonly ComparisonPoint[]): boolean {
  const onNote = points.filter((point) => point.inTolerance)
  const exact = onNote.filter(
    (point) => Math.abs(point.centsOff) <= SAME_VOICE_CENTS,
  )
  return (
    onNote.length >= ENOUGH_FOR_VERSE / 2 &&
    exact.length >= onNote.length * SAME_VOICE_SHARE
  )
}

/** The line of these sung best, when more than one was sung enough to say. */
function bestLineOf(
  points: readonly ComparisonPoint[],
  lines: Iterable<SungLine>,
): { text: string; accuracyPct: number } | null {
  const sung = [...lines]
    .filter((line) => line.words.length > 0)
    .sort((a, b) => a.time - b.time)
    .map((line, index, all) => {
      const until = all[index + 1]?.time ?? Infinity
      const own = points.filter((p) => p.time >= line.time && p.time < until)
      return {
        text: line.words.join(' '),
        judged: own.length,
        accuracyPct: computeScore(own).accuracyPct,
      }
    })
    .filter((line) => line.judged >= ENOUGH_FOR_LINE)
  if (sung.length < 2) return null
  const best = sung.reduce((a, b) => (b.accuracyPct > a.accuracyPct ? b : a))
  return { text: best.text, accuracyPct: best.accuracyPct }
}

/** What was sung between two moments of the song, from the run's verdicts. */
export function scoreVerse(
  points: readonly ComparisonPoint[],
  lines: Iterable<SungLine>,
  from: number,
  to: number,
): VerseScore {
  const own = points.filter((point) => point.time >= from && point.time <= to)
  if (own.length < ENOUGH_FOR_VERSE) return { heard: 'little' }
  if (isTheSong(own)) return { heard: 'song' }
  const { accuracyPct } = computeScore(own)
  const best = bestLineOf(own, lines)
  return {
    heard: 'singer',
    accuracyPct,
    // Lines too short to name can leave the best of the rest under the whole.
    bestLine: best !== null && best.accuracyPct > accuracyPct ? best : null,
  }
}
