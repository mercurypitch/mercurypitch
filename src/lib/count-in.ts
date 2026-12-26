// ============================================================
// Count-in: four full-second beats before singing, once the mic is ready
// ============================================================
//
// Shared by the website (First Light voiceprint, Voice Mirror) and the
// native onboarding's sung line so every first-visit count-in keeps the
// same pace and rules:
//
//   • Four beats, one full second each: 4, 3, 2, 1, then the take starts
//     at once. Starting at 4 gives the singer a full beat to settle onto
//     the screen before 3, 2, 1.
//   • Never begins before the microphone is ready.
//   • Timer-driven screens wait for two animation frames (one real paint
//     of "4") before starting beat 4's full second, so a slow phone never
//     cuts the first number short while laying out or mounting the stage.
//   • Audio-clock screens (the native app's sung line) read the beat from
//     time-to-onset through `countInBeatAt` on the same 4 x 1s rule.

/** The number of beats counted in before a first-visit singing take. */
export const COUNT_IN_BEATS = 4

/** Each count-in beat's length, seconds. */
export const COUNT_IN_BEAT_SEC = 1

/** Each count-in beat's length, milliseconds. */
export const COUNT_IN_BEAT_MS = COUNT_IN_BEAT_SEC * 1000

/** Total count-in duration, seconds. */
export const COUNT_IN_SEC = COUNT_IN_BEATS * COUNT_IN_BEAT_SEC

/**
 * The count-in beat at `secondsFromStart` (negative while counting down to
 * the take's start at 0): 4 in [-4, -3), 3 in [-3, -2), 2 in [-2, -1),
 * 1 in [-1, 0), and null outside that window.
 */
export function countInBeatAt(
  secondsFromStart: number,
  beats = COUNT_IN_BEATS,
  beatSec = COUNT_IN_BEAT_SEC,
): number | null {
  const total = beats * beatSec
  if (secondsFromStart >= 0 || secondsFromStart < -total) return null
  return Math.ceil(-secondsFromStart / beatSec)
}

/**
 * Wait until the browser has painted the current DOM update (two animation
 * frames: the first runs before paint, the second after paint has hit the
 * screen). Returns false if aborted before paint finishes.
 */
export function waitForPaint(signal?: AbortSignal): Promise<boolean> {
  if (signal?.aborted === true) return Promise.resolve(false)
  if (typeof requestAnimationFrame !== 'function') return Promise.resolve(true)
  if (
    typeof document !== 'undefined' &&
    document.visibilityState === 'hidden'
  ) {
    return Promise.resolve(true)
  }

  return new Promise<boolean>((resolve) => {
    let frame = 0
    let settled = false

    const finish = (ok: boolean): void => {
      if (settled) return
      settled = true
      if (frame !== 0 && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(frame)
      }
      signal?.removeEventListener('abort', onAbort)
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibility)
      }
      resolve(ok)
    }

    const onAbort = (): void => finish(false)
    const onVisibility = (): void => {
      if (document.visibilityState === 'hidden') finish(true)
    }

    signal?.addEventListener('abort', onAbort, { once: true })
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibility)
    }

    frame = requestAnimationFrame(() => {
      if (settled) return
      frame = requestAnimationFrame(() => finish(true))
    })
  })
}

/**
 * Wait `ms` milliseconds unless `signal` aborts first. Resolves true if the
 * full wait elapsed and false if aborted.
 */
export function waitAbortable(
  ms: number,
  signal?: AbortSignal,
): Promise<boolean> {
  if (signal?.aborted === true) return Promise.resolve(false)
  if (ms <= 0) return Promise.resolve(true)

  return new Promise<boolean>((resolve) => {
    let settled = false
    const onAbort = (): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(false)
    }
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      signal?.removeEventListener('abort', onAbort)
      resolve(true)
    }, ms)
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

export interface CountInOptions {
  /** Beats to count down (defaults to COUNT_IN_BEATS = 4). */
  readonly beats?: number
  /** Duration of each beat in ms (defaults to COUNT_IN_BEAT_MS = 1000). */
  readonly beatMs?: number
  /** Must return true before counting begins and throughout the count. */
  readonly micReady?: () => boolean
  /** Called with 4, 3, 2, 1 as each beat starts, and null once finished or stopped. */
  readonly onBeat: (beat: number | null) => void
  /** Return false if the caller was unmounted or superseded. */
  readonly alive?: () => boolean
  /** Aborts any pending paint wait or beat timer immediately. */
  readonly signal?: AbortSignal
  /** Paint wait before beat 4's full second starts (defaults to waitForPaint). */
  readonly afterPaint?: (signal?: AbortSignal) => Promise<boolean>
}

/**
 * Run a 4, 3, 2, 1 count-in once the microphone is ready. Shows the first
 * number, waits for it to paint, then holds each number for a full second
 * before clearing the count and resolving true so the take starts at once.
 * Resolves false if the mic is not ready or the run is aborted/unmounted.
 */
export async function runCountIn(options: CountInOptions): Promise<boolean> {
  const beats = options.beats ?? COUNT_IN_BEATS
  const beatMs = options.beatMs ?? COUNT_IN_BEAT_MS
  const alive = options.alive ?? (() => true)
  const micReady = options.micReady ?? (() => true)
  const afterPaint = options.afterPaint ?? waitForPaint
  const { signal, onBeat } = options

  const active = (): boolean =>
    alive() && signal?.aborted !== true && micReady()

  if (!active()) return false

  onBeat(beats)
  const painted = await afterPaint(signal)
  if (!painted || !active()) {
    onBeat(null)
    return false
  }

  for (let beat = beats; beat >= 1; beat--) {
    if (beat < beats) onBeat(beat)
    const waited = await waitAbortable(beatMs, signal)
    if (!waited || !active()) {
      onBeat(null)
      return false
    }
  }

  onBeat(null)
  return true
}
