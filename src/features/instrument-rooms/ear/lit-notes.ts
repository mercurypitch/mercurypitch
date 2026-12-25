// ============================================================
// Lit notes: says at once which note asked for was just heard
// ============================================================
//
// The count waits until a note's window has closed. A player wants the answer
// in the moment, so the nearest note of that name lights up as it is heard,
// in whatever octave the microphone took it for.

import type { GuitarInputPitch } from '@/lib/guitar/input-events'
import type { ScoreNote } from '../run/room-score'

export interface LitNotesOptions {
  /** The notes asked for one at a time, by their beat. */
  readonly order: readonly ScoreNote[]
  readonly secondsOf: (beat: number) => number
  /** How early and how late a note may be, in seconds. */
  readonly early: number
  readonly late: number
  /** What was lit since play was pressed. */
  readonly lit: Set<string>
  readonly onLight: (note: ScoreNote) => void
}

export interface LitNotes {
  /** `pitch` was struck at `at`, in seconds as `secondsOf` counts them. */
  heard(pitch: Pick<GuitarInputPitch, 'midi'>, at: number): void
}

/** The same note, or the one an octave to either side. */
const sameName = (left: number, right: number): boolean =>
  Math.abs(left - right) <= 12 && (left - right) % 12 === 0

export function createLitNotes(options: LitNotesOptions): LitNotes {
  const { order, secondsOf, early, late, lit } = options
  /** The first note a strike now could still be for. */
  let first = 0

  const lateBy = (note: ScoreNote, at: number): number =>
    at - secondsOf(note.startBeat)

  return {
    heard(pitch, at) {
      while (first < order.length && lateBy(order[first]!, at) > late)
        first += 1
      let nearest: ScoreNote | null = null
      for (let index = first; index < order.length; index += 1) {
        const note = order[index]!
        if (lateBy(note, at) < -early) break
        if (lit.has(note.id) || !sameName(pitch.midi, note.midi)) continue
        if (
          nearest === null ||
          Math.abs(lateBy(note, at)) < Math.abs(lateBy(nearest, at))
        )
          nearest = note
      }
      if (nearest === null) return
      lit.add(nearest.id)
      options.onLight(nearest)
    },
  }
}
