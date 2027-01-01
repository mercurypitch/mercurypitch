// ============================================================
// The Routine Runner, from its setup to its last card
// ============================================================
//
// The real exercise, its base and its controller, moved on by hand. The
// singer here sings each note as it was played, but for the first, which is a
// little sharp: so the last note, the best one and the average differ. The
// English pins and the pseudo-language walk read the same screens.
//
// A test that uses this mocks Merc's gate, the analytics, the tracker's
// canvas and the keeping of a take, as the ones of exercise-shell.fixture.tsx
// do, and besides: the recording of a run, the level it moves, and the note
// dial, which has words of its own beside its name.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import { vi } from 'vitest'
import RoutineRunnerExercise from './RoutineRunnerExercise'

const nothing = (): void => undefined

/** Puts back what a screen left behind it. Call it before and after each. */
export function clearAway(): void {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  vi.restoreAllMocks()
  // jsdom draws no canvas, and says so at length each time it is asked.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  localStorage.clear()
}

const find = (root: ParentNode, selector: string): HTMLElement => {
  const found = root.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`nothing here is ${selector}`)
  return found
}

/** How far off the first note is sung, in cents. */
const SHARP = 20

const setUp = (): HTMLElement => {
  let notes = 0
  let heard = 0
  const { container } = render(() => (
    <RoutineRunnerExercise
      audioEngine={
        {
          getMicStream: () => null,
          getFrequencyData: () => null,
          stopTone: nothing,
          playTone: async (frequency: number) => {
            heard = frequency * (notes === 0 ? 2 ** (SHARP / 1200) : 1)
            notes++
            await Promise.resolve()
          },
        } as never
      }
      practiceEngine={
        {
          isMicActive: () => true,
          stopMic: nothing,
          getInputLevel: () => 0,
          update: () => ({ frequency: heard, clarity: 0.9, cents: 0 }),
        } as never
      }
      onBack={nothing}
    />
  ))
  return find(container, '.exercise-runner')
}

/** How many notes each part of the routine asks for. */
const NOTES = [5, 8, 8, 7, 4]

/** From a note's sound to its time to be sung, and on to the next sound. */
const TO_SING_MS = 250
const TO_NEXT_MS = 2400
/** From the last note of a part to the first of the next. */
const REST_MS = 500

/** Starts the routine and goes on for so many milliseconds. */
const begun = async (ms: number): Promise<HTMLElement> => {
  vi.useFakeTimers()
  // Four frames a second are enough to score a note by.
  vi.stubGlobal('requestAnimationFrame', (draw: () => void) =>
    setTimeout(draw, 250),
  )
  vi.stubGlobal('cancelAnimationFrame', clearTimeout)
  const shell = setUp()
  fireEvent.click(find(shell, '.exercise-idle-start'))
  await vi.advanceTimersByTimeAsync(ms)
  return shell
}

/** So far into the routine that a note of a part, both counted from 1, sounds. */
const msTo = (part: number, note = 1): number =>
  NOTES.slice(0, part - 1).reduce(
    (sum, notes) => sum + notes * (TO_SING_MS + TO_NEXT_MS) + REST_MS,
    (note - 1) * (TO_SING_MS + TO_NEXT_MS) + 10,
  )

const played = async (part: number, note?: number): Promise<HTMLElement> =>
  find(await begun(msTo(part, note)), '.exercise-active-phase')

const sung = async (part: number, note?: number): Promise<HTMLElement> =>
  find(await begun(msTo(part, note) + TO_SING_MS), '.exercise-active-phase')

export const SCREENS = {
  'the setup': setUp,
  'the warm-up, played': async () => await played(1),
  'the warm-up, sung': async () => await sung(1),
  'the scale up, played': async () => await played(2),
  'the scale up, sung': async () => await sung(2, 8),
  'the scale down, played': async () => await played(3),
  'the scale down, sung': async () => await sung(3),
  'the arpeggio, played': async () => await played(4),
  'the arpeggio, sung': async () => await sung(4),
  'the cool-down, played': async () => await played(5),
  'the cool-down, sung': async () => await sung(5),
  'the stage before a note was sung': async () =>
    find(await begun(msTo(1)), '.exercise-canvas-area'),
  'the stage after a note': async () =>
    find(await begun(msTo(1, 2)), '.exercise-canvas-area'),
  'a routine that is over': async () =>
    find(await begun(msTo(6)), '.exercise-result-summary'),
  'a routine that was stopped': async () => {
    const shell = await begun(msTo(1, 3))
    fireEvent.click(find(shell, '.exercise-active-controls button'))
    return find(shell, '.exercise-result-summary')
  },
} satisfies Record<string, () => HTMLElement | Promise<HTMLElement>>

export type Screen = keyof typeof SCREENS
