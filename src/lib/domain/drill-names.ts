// ============================================================
// The drills that advice names: "Start here: Long Note"
// ============================================================
//
// First Light's lit card and the plan's Start here name a drill for whoever
// has just been heard, and open it. One list for both, so a card opens what it
// says. The names are the ones on the drills' own cards (ExerciseMenu.tsx),
// which a test holds them to (BeatMap.test.tsx).

import type { ExerciseType } from './exercise-contracts'
import { EXERCISE_INTERVAL_TRAINER, EXERCISE_LONG_NOTE, } from './exercise-contracts'

export const LONG_NOTE = 'Long Note'
export const INTERVAL_TRAINER = 'Interval Trainer'

const DRILLS: ReadonlyMap<string | null, ExerciseType> = new Map([
  [LONG_NOTE, EXERCISE_LONG_NOTE],
  [INTERVAL_TRAINER, EXERCISE_INTERVAL_TRAINER],
])

/**
 * The drill of this name, for whoever opens it: a card that says "Long Note"
 * opens Long Note, not the list it is on. Undefined for a card that names a
 * room alone. Looked up by name, which is all that a plan keeps of its drill
 * (plan-record.ts).
 */
export function drillNamed(name: string | null): ExerciseType | undefined {
  return DRILLS.get(name)
}
