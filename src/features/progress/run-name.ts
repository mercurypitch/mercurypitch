// ============================================================
// What a run is called, as Progress shows it
// ============================================================
//
// A run is saved under a name in English, and that text is data, the same in
// every language: a melody's name in the library (src/lib/saved-names.ts),
// "Exercise: " and an exercise's id in words, "Challenge: " and a task's
// title, "Legend: " and a Legend's. Read it through this where it is drawn.
//
// One of Merc's exercises is called what its room is called. The singer
// opened Long note, and "Exercise: Long Note Lantern" is the code's own name
// for it. Any other exercise, and a task, say what they are in the app's
// language, with the rest as it was saved. "Legend" is a name, and stays; the
// title after it reads as the Legend room has it.

import { legendTitle } from '@/lib/mark-words'
import { shownMelodyName } from '@/lib/saved-names'
import { SAVED_NAMES } from '@/lib/saved-names.messages'
import { exerciseName, isRoomExercise } from '@/stores/exercise-names'

const EXERCISE = 'Exercise: '
const CHALLENGE = 'Challenge: '
const LEGEND = 'Legend: '

/** The id whose words an exercise's name is (`exerciseRecordName` writes them). */
const idOf = (words: string): string => words.toLowerCase().replaceAll(' ', '-')

/** A run's name as Progress shows it, from the one it was saved under. */
export function shownRunName(saved: string): string {
  if (saved.startsWith(EXERCISE)) {
    const name = saved.slice(EXERCISE.length)
    const id = idOf(name)
    return isRoomExercise(id)
      ? exerciseName(id)
      : SAVED_NAMES.exerciseRun({ name })
  }
  if (saved.startsWith(CHALLENGE)) {
    const name = saved.slice(CHALLENGE.length)
    return SAVED_NAMES.challengeRun({ name })
  }
  if (saved.startsWith(LEGEND)) {
    return `${LEGEND}${legendTitle(saved.slice(LEGEND.length))}`
  }
  return shownMelodyName(saved)
}
