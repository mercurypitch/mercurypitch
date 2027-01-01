// ============================================================
// Sing It in Time's test singer: a run with somebody at the microphone
// ============================================================
//
// The drill stands on `useBaseExercise`, which opens the microphone and keeps
// the state of the run. For a test of what the drill says, this stands in its
// place with a singer before it: one who reads the note under the cursor on
// the sheet, as it is drawn, and sings it as far off as the test has it, or
// not at all. What is heard goes to the real controller and the real judge.
//
//   vi.mock('../use-base-exercise', async () => ({
//     useBaseExercise: (await import('./in-time-singer.fixture')).standIn,
//   }))

import { batch, createSignal } from 'solid-js'
import { midiToFrequency } from '@/lib/frequency-to-note'
import type { ExerciseResult, ExerciseState } from '../types'

/** How far off a note is sung, in cents, by its place in its tune and the
 *  tune's place in the run, both from 0; null for a note not sung. */
export type Singer = (note: number, tune: number) => number | null

let singer: Singer = () => null
/** Who sings from now on. */
export const sings = (who: Singer): void => {
  singer = who
}

/** The note the singer is on now, in MIDI: the one the cursor lights. */
function sung(): number | null {
  const notes = [...document.querySelectorAll('[data-testid="tune-note"]')]
  const at = notes.findIndex((n) => n.getAttribute('data-tone') === 'now')
  if (at < 0) return null
  const done = document.querySelectorAll('[data-state="done"]').length
  const cents = singer(at, done)
  return cents === null
    ? null
    : Number(notes[at].getAttribute('data-midi')) + cents / 100
}

const WAITING: ExerciseState = {
  status: 'idle',
  currentScore: 0,
  elapsedMs: 0,
  metrics: {},
}

/** What the drill is given for its run. It listens once a frame. */
export function standIn() {
  const [state, setState] = createSignal<ExerciseState>(WAITING)
  const [result, setResult] = createSignal<ExerciseResult | null>(null)
  const [freq, setFreq] = createSignal<number | null>(null)
  let history: { freq: number; time: number; cents: number; clarity: number }[]
  let startedAt = 0
  let listening = 0
  const disposers: (() => void)[] = []
  const elapsed = (): number => performance.now() - startedAt

  const listen = (): void => {
    const midi = sung()
    const heard = midi === null ? null : midiToFrequency(midi)
    if (heard !== null)
      history.push({
        freq: heard,
        time: elapsed() / 1000,
        cents: 0,
        clarity: 0.9,
      })
    batch(() => {
      setFreq(heard)
      setState((s) => ({ ...s, elapsedMs: elapsed() }))
    })
    listening = requestAnimationFrame(listen)
  }
  const hush = (): void => {
    cancelAnimationFrame(listening)
    for (const dispose of disposers) dispose()
  }

  return {
    state,
    result,
    start: async (): Promise<boolean> => {
      await Promise.resolve()
      history = []
      startedAt = performance.now()
      setState({ ...WAITING, status: 'active' })
      listening = requestAnimationFrame(listen)
      return true
    },
    stop: hush,
    reset: () => {
      hush()
      batch(() => {
        setResult(null)
        setState(WAITING)
      })
    },
    error: () => null,
    currentPitch: () => {
      const now = freq()
      return now === null ? null : { freq: now, clarity: 0.9, noteName: '' }
    },
    pitchHistory: () => history,
    _registerDispose: (dispose: () => void) => disposers.push(dispose),
    _setTargetPitch: () => undefined,
    _getElapsed: elapsed,
    _setRunning: (running: boolean) => {
      if (!running) hush()
    },
    _updateScore: (currentScore: number) =>
      setState((s) => ({ ...s, currentScore })),
    _completeWithResult: (r: ExerciseResult) =>
      batch(() => {
        setResult(r)
        setState((s) => ({ ...s, status: 'complete' }))
      }),
  }
}
