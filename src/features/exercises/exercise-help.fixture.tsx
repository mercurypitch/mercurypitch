// ============================================================
// An exercise's "?", pressed
// ============================================================
//
// The frame around a drill that says nothing of its own, with the help open
// under its head. The English pins and the pseudo-language walk read the same
// panel.
//
// A test that uses this mocks Merc's gate, the analytics and the keeping of a
// take, as the ones of exercise-shell.fixture.tsx do.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import type { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { isTitledExercise } from '@/stores/exercise-titles.messages'
import { DRILL_NAMES } from '@/tests/helpers/drill-names'
import { ExerciseShell } from './ExerciseShell'

/** A drill of the Exercises page. Merc's rooms stand in no such frame. */
export type Drill = Parameters<typeof EXERCISE_TITLES.title>[0]

export const DRILLS: readonly Drill[] =
  Object.keys(DRILL_NAMES).filter(isTitledExercise)

const nothing = (): void => undefined

/** The panel the "?" of `drill` opens, in place of the last one. */
export function helpOf(drill: Drill): HTMLElement {
  cleanup()
  const { container } = render(() => (
    <ExerciseShell
      type={drill}
      title="The drill"
      status={() => 'idle'}
      currentScore={() => 0}
      resultScore={() => null}
      idlePlaceholder={<p>The brief</p>}
      onBack={nothing}
      onStart={nothing}
      activeContent={<></>}
      onStop={nothing}
      resultSummary={<></>}
      onTryAgain={nothing}
      onChangeTarget={nothing}
    />
  ))
  fireEvent.click(container.querySelector('.exercise-help-btn')!)
  return container.querySelector<HTMLElement>('.exercise-help-panel')!
}
