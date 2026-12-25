// ============================================================
// Frame readings: what a run's frame times come to
// ============================================================
//
// Arithmetic only, on the times requestAnimationFrame handed over and on how
// long each frame took to draw. An average hides a stutter, so the slowest
// second and the late frames stand beside it.

/** A frame this many times the usual gap after the last one is late. */
const LATE_AFTER = 1.5
const SECOND_MS = 1000
/** Frame times are rounded, to a whole millisecond on an iPhone. */
const ROUNDING_MS = 1

export interface FrameReading {
  frames: number
  seconds: number
  /** Frames a second over the whole run. */
  fps: number
  /** Frames in the worst second of the run. */
  slowestSecond: number
  /** Frames that came more than half a frame too late. */
  late: number
  /** Time in our own drawing code: the middle frame, and the slowest 5%. */
  drawTypical: number
  drawSlow: number
}

const gaps = (times: readonly number[]): number[] =>
  times.slice(1).map((time, index) => time - times[index]!)

/** The value a share of the sorted values lie below. */
function at(values: readonly number[], share: number): number {
  const sorted = [...values].sort((left, right) => left - right)
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))]!
}

/**
 * How often this screen asks for a frame, from frames that drew nothing. Low
 * power mode halves it, so a run is read against this and not against 60.
 */
export function screenRate(emptyFrames: readonly number[]): number | null {
  if (emptyFrames.length < 2) return null
  const between = gaps(emptyFrames)
  const middle = at(between, 0.5)
  // The mean of the ordinary gaps: whole milliseconds read 60 as 59 or 63.
  const ordinary = between.filter((gap) => gap < middle * LATE_AFTER)
  const mean = ordinary.reduce((sum, gap) => sum + gap, 0) / ordinary.length
  return Math.round(SECOND_MS / mean)
}

/**
 * The rate a loop comes to on this screen when it draws at most `cap` frames a
 * second: whole screen frames, so a cap of 45 is 30 on a screen of 60. Late
 * frames of a run held back on purpose are read against this. The rule is the
 * limiter's own (src/lib/frame-rate-limiter.ts), its tolerance with it.
 */
export function heldRate(screen: number, cap: number): number {
  if (!Number.isFinite(cap) || cap <= 0) return screen
  const wait = SECOND_MS / cap - Math.min(1, SECOND_MS / cap / 10)
  return screen / Math.max(1, Math.ceil((wait * screen) / SECOND_MS - 1e-6))
}

function slowestSecond(times: readonly number[]): number {
  const end = times.at(-1)! + ROUNDING_MS
  let slowest = Number.POSITIVE_INFINITY
  let next = 0
  for (let from = 0; from < times.length; from += 1) {
    const until = times[from]! + SECOND_MS + ROUNDING_MS
    if (until > end + ROUNDING_MS / 2) break
    while (next < times.length && times[next]! <= until) next += 1
    slowest = Math.min(slowest, next - from - 1)
  }
  return Number.isFinite(slowest) ? slowest : times.length - 1
}

export function readFrames(
  times: readonly number[],
  drawMs: readonly number[],
  /** The rate the run could reach: the screen's, or the rate it was held to. */
  rate: number,
): FrameReading {
  if (times.length < 2) {
    return {
      frames: times.length,
      seconds: 0,
      fps: 0,
      slowestSecond: 0,
      late: 0,
      drawTypical: drawMs.length === 0 ? 0 : at(drawMs, 0.5),
      drawSlow: drawMs.length === 0 ? 0 : at(drawMs, 0.95),
    }
  }
  const seconds = (times.at(-1)! - times[0]!) / SECOND_MS
  const lateGap = (SECOND_MS / rate) * LATE_AFTER
  return {
    frames: times.length,
    seconds,
    fps: (times.length - 1) / seconds,
    slowestSecond: slowestSecond(times),
    late: gaps(times).filter((gap) => gap > lateGap).length,
    drawTypical: at(drawMs, 0.5),
    drawSlow: at(drawMs, 0.95),
  }
}
