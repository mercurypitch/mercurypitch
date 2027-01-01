// ============================================================
// Split pace: how long a song still takes on this device
// ============================================================
//
// A phone can need many times what a computer does, so no fixed number is
// true for both. The splitter works through a song in parts of equal length
// and reports each one, and the parts that are done say how long the rest
// takes. Before the first part there is only an estimate, from the length of
// the song and two measured paces.

export interface SplitProgress {
  /** When the first part began: after the model's load, which is no pace. */
  startedAt: number
  /** How much of the song is done, 0 to 100. */
  percent: number
  /** When that much was done. */
  at: number
}

const MINUTE_MS = 60_000

/**
 * Seconds of work for a minute of song, measured in Chromium on 1 January
 * 2027: with four threads of a desktop processor, and with three quarters of
 * one core of it in place of a slow phone. One and a half cores took 209. No
 * phone has been measured yet.
 */
const WORK_PER_SONG_MINUTE = { fast: 102, slow: 424 } as const

export interface MinuteRange {
  from: number
  to: number
}

/** Whole minutes a song of this length takes, from a fast device to a slow one. */
export function splitMinutesExpected(
  durationSec: number | null,
): MinuteRange | null {
  if (durationSec === null || durationSec <= 0) return null
  const minutes = (pace: number): number =>
    Math.ceil(((durationSec / 60) * pace) / 60)
  return {
    from: minutes(WORK_PER_SONG_MINUTE.fast),
    to: minutes(WORK_PER_SONG_MINUTE.slow),
  }
}

/** Whole minutes left, rounded up, or null while nobody can say. */
export function splitMinutesLeft(
  progress: SplitProgress,
  now: number,
): number | null {
  const { startedAt, percent, at } = progress
  const spent = at - startedAt
  if (percent <= 0 || percent >= 100 || spent <= 0) return null
  const left = (spent / percent) * (100 - percent) - Math.max(0, now - at)
  return Math.max(1, Math.ceil(left / MINUTE_MS))
}
