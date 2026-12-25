// ============================================================
// A made-up ear, for the rooms' own tests
// ============================================================
//
// Hears the notes it is told to, each from its strike until the next one,
// through the same window the real one reads. Notes told together ring as
// the chord they are.

import { octaveFor } from './chord-fit'
import type { EarStrike, OpenEar } from './room-ear'
import { EAR_WINDOW } from './room-ear'

export interface MadeUpEar extends OpenEar {
  /** Notes are struck at `at`, in seconds on its clock. */
  strike(at: number, ...midi: number[]): void
  /** Time goes by. */
  pass(seconds: number): void
}

export function createMadeUpEar(sampleRate = 48_000): MadeUpEar {
  let now = 10
  let told = 10
  const notes: { at: number; midi: number[] }[] = []
  return {
    context: {} as BaseAudioContext,
    sampleRate,
    exact: true,
    deviceId: null,
    now: () => now,
    reach: () => undefined,
    read() {
      const from = now - EAR_WINDOW / sampleRate
      // The note that fills the greater part of the window.
      const note = notes.findLast(({ at }) => at <= (from + now) / 2)
      return {
        from,
        to: now,
        frames: EAR_WINDOW,
        level: note === undefined ? 0.001 : 0.2,
        pitch:
          note === undefined
            ? null
            : { midi: note.midi[0]!, noteName: '', cents: 0, clarity: 0.95 },
      }
    },
    octave: () => octaveFor(notes.findLast(({ at }) => at <= now)?.midi ?? []),
    strikes() {
      const heard: EarStrike[] = notes
        .filter(({ at }) => at > told && at <= now)
        .map(({ at }) => ({ atFrame: Math.round(at * sampleRate), level: 0.3 }))
      told = now
      return heard
    },
    strike(at, ...midi) {
      notes.push({ at, midi })
      notes.sort((left, right) => left.at - right.at)
    },
    pass(seconds) {
      now += seconds
    },
  }
}
