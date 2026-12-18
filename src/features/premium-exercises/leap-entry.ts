// ============================================================
// Leap, as the exercise row, the picker and the Ear Lab describe it
// ============================================================
//
// The ways in say two things about Leap before the singer opens it: the
// best at the singer's level ("Best 5 of 6", leaps landed), and whether its
// demo plays by itself on the way in (a first visit). Both come from the
// store the room records into (leap-store.ts), so the way in and the room
// cannot disagree. It lives here, beside the catalogue, and reads no file
// of the room's: the room's own module graph stays out of the Sing
// screen's and the Ear Lab's.
//
// No note: each leap of a run starts on a new note, so there is no one
// note to name before it starts.

import { exerciseLevel } from '@/stores/exercise-level'
import { leapBest, leapDemoAutoPlays } from '@/stores/leap-store'
import { EXERCISES } from './exercises.messages'

export interface LeapEntry {
  /** Leap opens on no one note: always null. */
  note: () => string | null
  /** The best at the singer's level ("Best 5 of 6"), or null when none. */
  progress: () => string | null
  /** The demo plays by itself on the way in: a first visit. */
  demoAutoPlays: () => boolean
}

/** Reactive reads: each call reads the store as it is now. */
export function leapEntry(): LeapEntry {
  return {
    note: () => null,
    progress: () => {
      const best = leapBest(exerciseLevel())
      return best === null
        ? null
        : EXERCISES.bestOf(best.rounds, { best: best.landed })
    },
    demoAutoPlays: leapDemoAutoPlays,
  }
}
