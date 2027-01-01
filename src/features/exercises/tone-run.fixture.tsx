// ============================================================
// A run of a tone drill, put at any moment of it
// ============================================================
//
// The drills that hold or move one note stand on `useBaseExercise`, which
// opens the microphone and keeps the state of the run. For a test of what
// such a drill SHOWS, this stands in its place: the run is where the test
// puts it, with the numbers of that moment and the voice heard in it.
//
//   vi.mock('./use-base-exercise', async () => ({
//     useBaseExercise: (await import('./tone-run.fixture')).standIn,
//   }))
//
// The note dial draws fourteen names of notes and has words of its own.
// `labelAlone` draws the one thing a drill hands it:
//
//   vi.mock('@/components/NoteDial', async () => ({
//     NoteDial: (await import('./tone-run.fixture')).labelAlone,
//   }))

import type { JSX } from 'solid-js'
import { batch, createSignal } from 'solid-js'
import { midiToFrequency, midiToNoteName } from '@/lib/frequency-to-note'
import type { ExerciseResult, ExerciseState, ExerciseType } from './types'
import type { BaseExerciseStartOptions } from './use-base-exercise'

type Metrics = Readonly<Record<string, number>>

/** The voice so far: the note it is on now, and how loud each frame was. */
interface Voice {
  readonly midi?: number
  readonly rms?: readonly number[]
}

const WAITING: ExerciseState = {
  status: 'idle',
  currentScore: 0,
  elapsedMs: 0,
  metrics: {},
}

const [state, setState] = createSignal<ExerciseState>(WAITING)
const [result, setResult] = createSignal<ExerciseResult | null>(null)
const [voice, setVoice] = createSignal<Voice>({})
let count: BaseExerciseStartOptions['onLeadInProgress']
const nothing = (): void => undefined

const pitchNow = () => {
  const { midi } = voice()
  return midi === undefined
    ? null
    : {
        freq: midiToFrequency(midi),
        clarity: 0.9,
        noteName: midiToNoteName(midi),
      }
}

/** What a drill is given for its run. Its start waits for the test. */
export const standIn = () => ({
  state,
  result,
  start: async (options: BaseExerciseStartOptions = {}): Promise<boolean> => {
    count = options.onLeadInProgress
    setState({ ...WAITING, status: 'count-in' })
    return await new Promise<boolean>(nothing)
  },
  stop: nothing,
  reset: nothing,
  error: () => null,
  currentPitch: pitchNow,
  pitchHistory: () =>
    (voice().rms ?? []).map((rms, i) => ({
      freq: 220,
      time: i / 60,
      cents: 0,
      rms,
    })),
  _registerDispose: nothing,
  _setTargetPitch: nothing,
  _getElapsed: () => state().elapsedMs,
  _isRunning: () => state().status === 'active',
  _setRunning: nothing,
  _updateScore: nothing,
  _updateMetrics: nothing,
  _completeWithResult: nothing,
})

/** No run yet. Call it before each test. */
export const notBegun = (): void =>
  batch(() => {
    count = undefined
    setResult(null)
    setVoice({})
    setState(WAITING)
  })

/** So much of the count before a run is left, for a drill that has one. */
export const countingIn = (remainingMs: number): void => {
  if (count === undefined) throw new Error('this drill has no count-in')
  count(remainingMs)
}

/** A run under way, at the moment these numbers say. */
export const underWay = (
  metrics: Metrics = {},
  heard: Voice & { readonly elapsedMs?: number } = {},
): void =>
  batch(() => {
    setVoice(heard)
    setState({
      ...WAITING,
      status: 'active',
      elapsedMs: heard.elapsedMs ?? 0,
      metrics,
    })
  })

/** A run that is over, with these numbers. */
export const over = (type: ExerciseType, metrics: Metrics): void =>
  batch(() => {
    setResult({ type, score: 72, metrics, completedAt: 1 })
    setState({ ...WAITING, status: 'complete' })
  })

/** In place of the note dial: what it is for, and no more. */
export const labelAlone = (props: { label?: string }): JSX.Element => (
  <p>{props.label}</p>
)
