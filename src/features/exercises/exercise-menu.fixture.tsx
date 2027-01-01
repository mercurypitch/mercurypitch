// ============================================================
// The Exercises page and its menu, state by state
// ============================================================
//
// What the tab shows while no drill is open: the heading with the chip to the
// pitch loops, the filter, the first run's suggestion, the last runs and the
// library's cards; and the line that stands while a room loads. The English
// pins and the pseudo-language walk read the same screens.
//
// A test that uses this mocks the engines, the strip of rooms (drawn in
// rooms/web-rooms.fixture.tsx) and the room's own frame, which never comes.

import { cleanup, render } from '@solidjs/testing-library'
import { vi } from 'vitest'
import type { ExerciseType } from '@/lib/domain/exercise-contracts'
import * as contracts from '@/lib/domain/exercise-contracts'
import { ExercisesPage } from '@/pages/ExercisesPage'
import { resetNotifications } from '@/stores/notifications-store'
import type { SungRun } from '@/tests/helpers/sung-runs'
import { haveSung } from '@/tests/helpers/sung-runs'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const nothing = (): void => undefined

/** Every id an exercise can have, the rooms' among them. */
export const EVERY_ID = Object.entries(contracts).flatMap(([name, value]) =>
  name.startsWith('EXERCISE_') && typeof value === 'string'
    ? [value as ExerciseType]
    : [],
)

/** Puts back what a screen left behind it. Call it before and after each. */
export function clearAway(): void {
  cleanup()
  vi.restoreAllMocks()
  resetNotifications()
  localStorage.clear()
  haveSung([])
}

const find = (root: ParentNode, selector: string): HTMLElement => {
  const found = root.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`nothing here is ${selector}`)
  return found
}

const page = (open: ExerciseType | null = null): HTMLElement => {
  // The drill a first visit is pointed at is drawn by lot: Long Note here.
  const lot = vi.spyOn(Math, 'random').mockReturnValue(0)
  const { container } = render(() => (
    <ExercisesPage
      subscribeFrames={() => nothing}
      selectedExercise={() => open}
      autoStartExercise={() => false}
      onSelect={nothing}
      onQuickStart={nothing}
      onBack={nothing}
      onOpenZen={nothing}
    />
  ))
  lot.mockRestore()
  return container
}

/** The list of the last runs, after these. */
export const recent = (runs: readonly SungRun[]): HTMLElement => {
  haveSung(runs)
  return find(page(), '.exercise-recent')
}

/** What Long Note's card says after one run at this score. */
const afterOneRunAt = (score: number): HTMLElement => {
  haveSung([{ type: contracts.EXERCISE_LONG_NOTE, score }])
  return find(page(), '.exercise-card-stats')
}

export const SCREENS = {
  'the page before a first run': () => page(),
  'the last five runs': () =>
    recent([
      { type: contracts.EXERCISE_LONG_NOTE, score: 92, ago: 0 },
      { type: contracts.EXERCISE_VIBRATO, score: 71, ago: 5 * MINUTE },
      {
        type: contracts.EXERCISE_DRONE_INTONATION,
        score: 100,
        ago: 3 * HOUR,
        metrics: { stoppedEarly: 1 },
      },
      {
        type: contracts.EXERCISE_PITCH_HOLD,
        score: 40,
        ago: 2 * DAY,
        metrics: { stoppedEarly: 1, tooShort: 1 },
      },
      { type: contracts.EXERCISE_SIREN, score: 8, ago: 41 * DAY },
    ]),
  'a card after a run at 95': () => afterOneRunAt(95),
  'a card after a run at 80': () => afterOneRunAt(80),
  'a card after a run at 65': () => afterOneRunAt(65),
  'a card after a run at 50': () => afterOneRunAt(50),
  'a card after a run at 30': () => afterOneRunAt(30),
  'a room that is opening': async () => {
    const root = page(contracts.EXERCISE_HARMONY_LAKE)
    return await vi.waitFor(() => find(root, '[role="status"]'))
  },
} satisfies Record<string, () => HTMLElement | Promise<HTMLElement>>

export type Screen = keyof typeof SCREENS
