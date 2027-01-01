// ============================================================
// A drill's run, with nobody at the microphone
// ============================================================
//
// A drill that listens stands on `useBaseExercise`, which opens the
// microphone and keeps the state of the run. For a test of what such a drill
// SHOWS, this stands in its place: the run is where the test puts it, with the
// numbers the test gives it.
//
//   vi.mock('./use-base-exercise', async () => ({
//     useBaseExercise: (await import('@/tests/helpers/exercise-run')).standIn,
//   }))
//
// The note dial of a setup draws fourteen names of notes and has words of its
// own. `labelAlone` draws the one thing a drill hands it:
//
//   vi.mock('@/components/NoteDial', async () => ({
//     NoteDial: (await import('@/tests/helpers/exercise-run')).labelAlone,
//   }))

import type { JSX } from 'solid-js'
import { batch, createSignal } from 'solid-js'
import { resetAllDifficulties } from '@/features/practice-intelligence/difficulty-store'
import type { ExerciseResult, ExerciseState, ExerciseType, } from '@/lib/domain/exercise-contracts'
import { clearExerciseLaunchOverride } from '@/lib/domain/exercise-launch'

type Metrics = Readonly<Record<string, number>>

const WAITING: ExerciseState = {
  status: 'idle',
  currentScore: 0,
  elapsedMs: 0,
  metrics: {},
}

const [state, setState] = createSignal<ExerciseState>(WAITING)
const [result, setResult] = createSignal<ExerciseResult | null>(null)
const nothing = (): void => undefined

/** What a drill is given for its run. Starting it changes nothing here. */
export const standIn = () => ({
  state,
  result,
  start: async () => await Promise.resolve(true),
  stop: nothing,
  reset: nothing,
  error: () => null,
  currentPitch: () => null,
  pitchHistory: () => [],
  _registerDispose: nothing,
  _setTargetPitch: nothing,
  _getElapsed: () => 0,
  _isRunning: () => state().status === 'active',
  _setRunning: nothing,
  _updateScore: nothing,
  _updateMetrics: nothing,
  _completeWithResult: nothing,
})

/**
 * No run yet, nothing asked for by a launch, and every drill at the level it
 * starts from. Call it before each test.
 */
export const notBegun = (): void =>
  batch(() => {
    clearExerciseLaunchOverride()
    resetAllDifficulties()
    setResult(null)
    setState(WAITING)
  })

/** A run under way, at the point these numbers say. */
export const underWay = (metrics: Metrics = {}): void => {
  setState({ ...WAITING, status: 'active', metrics })
}

/** A run that is over, with these numbers and a score. */
export const over = (type: ExerciseType, metrics: Metrics, score = 72): void =>
  batch(() => {
    setResult({ type, score, metrics, completedAt: 1 })
    setState({ ...WAITING, status: 'complete' })
  })

/** In place of the note dial: what it is for, and no more. */
export const labelAlone = (props: { label?: string }): JSX.Element => (
  <p>{props.label}</p>
)
