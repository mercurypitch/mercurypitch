// ============================================================
// Verse score: how one stretch of a song was sung
// ============================================================
//
// From the verdicts on its frames (heard-run.ts) to what a card can say after
// a verse: how much of it was in tune, and the line that went best.
//
// It says nothing when too little was sung, and it never takes the song from
// the speakers for the singer (whose-voice.ts).

import type { ComparisonPoint } from './mic-scoring'
import { computeScore } from './mic-scoring'
import { whoSang } from './whose-voice'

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

/** Verdicts a line needs before it can be the best one: half a second of them. */
export const ENOUGH_FOR_LINE = 15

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

/**
 * What was sung between two moments of the song, from the run's verdicts, what
 * its microphone heard in the rests and how loud the artist was (HeardRun).
 */
export function scoreVerse(
  points: readonly ComparisonPoint[],
  lines: Iterable<SungLine>,
  from: number,
  to: number,
  restsHeard: number,
  artistLevel: number,
): VerseScore {
  const own = points.filter((point) => point.time >= from && point.time <= to)
  const heard = whoSang(own, restsHeard, artistLevel)
  if (heard !== 'singer') return { heard }
  const { accuracyPct } = computeScore(own)
  const best = bestLineOf(own, lines)
  return {
    heard,
    accuracyPct,
    // Lines too short to name can leave the best of the rest under the whole.
    bestLine: best !== null && best.accuracyPct > accuracyPct ? best : null,
  }
}
