// ============================================================
// Answerable: the notes one microphone can speak for on a piano
// ============================================================
//
// The listener names one note, or knows one chord, at a time. On a piano
// others are held underneath, so it is asked only about what is struck while
// nothing else is down: played right, all of that was found in the room's own
// piece (32 of 32 and 48 of 48, rendered and read back). With both hands down
// it found 54 of 76, and calling the rest missed would be untrue. A song that
// leaves it too little is not followed at all, and the stage says so.

import type { ScoreNote } from '../run/room-score'
import { strokesOf } from './strokes'

/** A note may be held this far into the next; hands are not that exact. */
const LEGATO_BEATS = 0.05
/** Less than this share of the strokes alone, and it does not follow. */
const ENOUGH = 0.5

const strokesAlone = (notes: readonly ScoreNote[]) => {
  let heldTo = Number.NEGATIVE_INFINITY
  return strokesOf(notes).filter((stroke) => {
    const single = heldTo <= stroke.startBeat + LEGATO_BEATS
    for (const { startBeat, duration } of stroke.notes)
      heldTo = Math.max(heldTo, startBeat + duration)
    return single
  })
}

/** The notes struck while no other is held; `notes` is by beat. */
export const alone = (notes: readonly ScoreNote[]): readonly ScoreNote[] =>
  strokesAlone(notes).flatMap((stroke) => stroke.notes)

/** Whether the microphone can follow these notes. */
export function canFollow(notes: readonly ScoreNote[]): boolean {
  const all = strokesOf(notes).length
  return all > 0 && strokesAlone(notes).length / all >= ENOUGH
}
