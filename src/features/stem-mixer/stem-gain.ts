// ============================================================
// Stem gains: opened, moved and closed without a step
// ============================================================
//
// A gain that jumps cuts into the waveform, and the cut is a pop. So no level
// is written on a stem that plays: the gain heads for it and is there within a
// few hundredths of a second (docs/agent/MISTAKES.md, pop-free audio).
//
// `setTargetAtTime` goes from wherever the gain is, so nothing is cancelled or
// read back. In Firefox a cancel first takes the running ramp away and then
// `gain.value` says what is left without it.

import { PRESS_LEAD_SECS } from '@/lib/audio-press-lead'

/** How long a stem takes to come in, in a straight line. */
const OPEN_SECS = 0.03
/** Mute, solo and the faders move at the pace of a pause's own release. */
const MOVE_TAU_SECS = 0.01

/** The stems still coming in, and when each is all the way in. */
const openFrom = new WeakMap<AudioParam, number>()

/** Bring a new stem in from silence, as its source starts at `at`. */
export function openStemGain(
  gain: AudioParam,
  at: number,
  level: number,
): void {
  // Shut from the first: rounding `at` to a frame must not let a sample by.
  gain.value = 0
  gain.setValueAtTime(0, at)
  gain.linearRampToValueAtTime(level, at + OPEN_SECS)
  openFrom.set(gain, at + OPEN_SECS)
}

/**
 * Take a gain to `level` from wherever it is, by the time constant `tau`. A
 * stem still coming in gets all the way in first: its ramp runs on to the
 * level it set out for. Returns when the gain sets off.
 */
export function moveGain(
  gain: AudioParam,
  now: number,
  level: number,
  tau: number = MOVE_TAU_SECS,
): number {
  const from = Math.max(now + PRESS_LEAD_SECS, openFrom.get(gain) ?? 0)
  gain.setTargetAtTime(level, from, tau)
  return from
}

/**
 * Close the stems' gains with the documented release shape, an asymptotic
 * decay: the 50 ms LINEAR fade this replaced is the "squeezed pop" at a silence
 * boundary. Returns when the last fade is over, which the sources have to
 * outlast. Tolerates nodes whose context is already gone.
 */
export function closeStemGains(
  gains: readonly AudioParam[],
  now: number,
  fadeOutSecs: number,
): number {
  const over = gains.map((gain) => {
    try {
      return moveGain(gain, now, 0, fadeOutSecs / 5) + fadeOutSecs
    } catch (_) {
      return 0
    }
  })
  return Math.max(now + fadeOutSecs, ...over)
}
