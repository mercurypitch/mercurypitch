// ============================================================
// The runs a singer has behind them
// ============================================================
//
// For the tests of what draws them: the list of exercises, the frame around a
// drill and the suggestions. Those stand in two features, and a routine is a
// third one's, so this is out here.

import { exerciseScoringVersion } from '@/features/exercises/exercise-comparability'
import { autoAdvanceRoutineSegment, loadSharedRoutine, } from '@/features/routines/use-daily-routine'
import type { ExerciseType } from '@/lib/domain/exercise-contracts'
import { EXERCISE_HISTORY_KEY } from '@/lib/practice-lists'
import { applyPersistedValue } from '@/lib/storage'

export interface SungRun {
  readonly type: ExerciseType
  readonly score: number
  /** How long ago it was, in ms; just now where nothing is said. */
  readonly ago?: number
  /** Marks of a run that was not scored. */
  readonly metrics?: Readonly<Record<string, number>>
}

/** Puts a history on the device in place of the last one, the newest run
 *  first, each scored the way the app scores today. */
export function haveSung(runs: readonly SungRun[]): void {
  const now = Date.now()
  applyPersistedValue(
    EXERCISE_HISTORY_KEY,
    JSON.stringify(
      runs.map(({ type, score, ago = 0, metrics = {} }) => ({
        type,
        score,
        metrics,
        completedAt: now - ago,
        scoringVersion: exerciseScoringVersion(type),
      })),
    ),
  )
}

/** Starts a routine that asks for three runs of one drill, and has the first
 *  of them done. A routine stays up once it is loaded. */
export function afterFirstOfThree(exercise: ExerciseType): void {
  loadSharedRoutine({
    id: 'three-runs',
    name: 'Three runs',
    description: 'a drill worth repeating',
    segments: [
      { type: 'exercise', durationSec: 150, config: { exercise }, reps: 3 },
    ],
  })
  autoAdvanceRoutineSegment(exercise)
}
