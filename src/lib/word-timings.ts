// ============================================================
// Word timings — when the words of a song's lines are sung, as the lyrics keep it
// ============================================================

export type WordTimingsMap = Record<number, number[]>

export interface WordSweepPoint {
  /** Absolute song time in seconds. */
  time: number
  /** Visual position through the word, from 0 (first glyph) to 1 (last). */
  progress: number
}

/** Per line, then per word, a time-to-highlight-position curve. */
export type WordSweepTimingsMap = Record<
  number,
  Record<number, WordSweepPoint[]>
>

export interface LyricsTimingExtension {
  /** Exact audible end of each word. Uses the same line/word indices as starts. */
  wordEndTimings: WordTimingsMap
  /** Optional non-linear marker path for held and segmented vowels. */
  wordSweepTimings: WordSweepTimingsMap
}
