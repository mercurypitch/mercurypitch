// ============================================================
// Unscored run line: what the result card says in place of a grade
// ============================================================
//
// A run stopped before its end was not scored (exercise-comparability.ts),
// and no letter, percentage or best may say otherwise. A Manual run that sang
// too little (`tooShortToScore` in timer-preference.ts) was not stopped early,
// so the stopped line would tell the singer the wrong thing to do next: it has
// a line of its own.

import { EXERCISE_RESULT } from './exercise-result.messages'
import { MIN_SCORED_SECONDS } from './timer-preference'

/** The line a run that was not scored shows, for why it was not. Read it
 *  where it is drawn, as `unscoredLine` of the shell is. */
export function unscoredRunLine(
  metrics: Readonly<Record<string, number>> | undefined,
): string {
  return (metrics?.tooShort ?? 0) > 0
    ? EXERCISE_RESULT.tooShort(MIN_SCORED_SECONDS)
    : EXERCISE_RESULT.stoppedEarly
}
