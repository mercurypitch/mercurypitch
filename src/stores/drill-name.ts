// ============================================================
// What a drill is called, wherever a screen names one
// ============================================================
//
// By the name on its own card of the Exercises page, so that a daily routine,
// a week of the path, the last runs and a suggestion all say what the singer
// finds there. Merc's nine rooms have names of their own (exercise-names.ts).

import type { ExerciseType } from '@/lib/domain/exercise-contracts'
import { exerciseRecordName } from '@/lib/exercise-record-name'
import { exerciseName, isRoomExercise } from './exercise-names'
import { EXERCISE_TITLES, isTitledExercise } from './exercise-titles.messages'

/**
 * A routine can come by a link, and a link can name a drill this version does
 * not know. That one goes by its id in words.
 */
export function drillName(id: ExerciseType | string): string {
  if (isRoomExercise(id)) return exerciseName(id)
  return isTitledExercise(id)
    ? EXERCISE_TITLES.title(id)
    : exerciseRecordName(id)
}
