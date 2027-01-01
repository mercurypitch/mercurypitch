// ============================================================
// What the app reads in a singer's practice, state by state
// ============================================================
//
// The suggestions under the Exercises page's heading, with the drills they
// offer, and the small pictures of practice: the days on a map, what the
// calendar says of one, and the line of the last scores. And what is said as
// a drill's level moves. The English pins and the pseudo-language walk read
// the same screens.
//
// A test that uses this mocks `usePracticeActivity`, which answers as
// `practiced` says.

import { cleanup, render } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { StreakCalendar } from '@/components/StreakCalendar'
import type { SessionSource } from '@/db/entities'
import type { ExerciseType } from '@/lib/domain/exercise-contracts'
import * as contracts from '@/lib/domain/exercise-contracts'
import { applyPersistedValue } from '@/lib/storage'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { setSessionResults } from '@/stores/practice-session-store'
import { haveSung } from '@/tests/helpers/sung-runs'
import { seedSessionWithNotes } from '@/tests/utils/session-fixtures'
import { updateDifficultyFromEma } from '../difficulty-store'
import { usePracticeActivity } from '../practice-activity'
import { CalendarHeatmap } from './CalendarHeatmap'
import { SparklineChart } from './SparklineChart'
import { WeaknessPanel } from './WeaknessPanel'

/** Every id an exercise can have, the rooms' among them. */
export const EVERY_ID = Object.entries(contracts).flatMap(([name, value]) =>
  name.startsWith('EXERCISE_') && typeof value === 'string'
    ? [value as ExerciseType]
    : [],
)

/** The levels of the drills, and the runs each stood at when it last moved. */
const LEVELS = [
  'mercurypitch_exercise_difficulty',
  'mercurypitch_exercise_difficulty_adjusted_at',
]

/** Notes sung three times each, this many cents off. */
const notesOff = (notes: readonly (readonly [midi: number, off: number])[]) => {
  for (let take = 0; take < 3; take += 1) {
    seedSessionWithNotes(notes.map(([midi, avgCents]) => ({ midi, avgCents })))
  }
}

/** So many runs today, which is Friday, May 8, 2026. */
const practiced = (
  count: number,
  bestScore = 0,
  sources: readonly SessionSource[] = [],
): void => {
  const today = { count, bestScore, sources: new Set(sources) }
  vi.mocked(usePracticeActivity).mockReturnValue(
    () => new Map(count === 0 ? [] : [['2026-05-08', today]]),
  )
}

/** Puts back what a screen left behind it. Call it before and after each. */
export function clearAway(): void {
  cleanup()
  localStorage.clear()
  resetNotifications()
  setSessionResults([])
  haveSung([])
  for (const key of LEVELS) applyPersistedValue(key, '{}')
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 4, 8, 12) })
  practiced(0)
}

/** Lets the clock go again. Call it once the last screen is away. */
export function clockRunsAgain(): void {
  vi.useRealTimers()
}

const panel = (): HTMLElement =>
  render(() => <WeaknessPanel fallback={<p>nothing weak</p>} />).container

/** The panel once this exercise is the weakest. */
export const weakestIs = (type: ExerciseType): HTMLElement => {
  haveSung([{ type, score: 41 }])
  return panel()
}

/** The panel once leaps of this size land the least. */
const intervalsOff = (size: 'small' | 'medium' | 'large') => () => {
  haveSung([
    {
      type: contracts.EXERCISE_INTERVAL_TRAINER,
      score: 90,
      metrics: { [`${size}IntervalAvg`]: 38 },
    },
  ])
  return panel()
}

/** What the calendar says of today, behind the day's own name. */
export const ofToday = (
  count: number,
  bestScore?: number,
  sources?: readonly SessionSource[],
): string => {
  practiced(count, bestScore, sources)
  const { container } = render(() => <StreakCalendar days={1} />)
  const tip = container.querySelector('[title]')?.getAttribute('title') ?? ''
  return tip.slice(tip.indexOf('\u2014') + 2)
}

/** What is said once five runs at this score move a drill's level. */
export const levelMoved = (score: number): string[] => {
  haveSung(
    Array.from({ length: 5 }, () => ({
      type: contracts.EXERCISE_SIREN,
      score,
    })),
  )
  updateDifficultyFromEma(contracts.EXERCISE_SIREN)
  return notifications().map((notice) => notice.message)
}

export const SCREENS = {
  'every suggestion': () => {
    haveSung([
      { type: contracts.EXERCISE_CADENCE, score: 41 },
      {
        type: contracts.EXERCISE_INTERVAL_TRAINER,
        score: 90,
        metrics: { largeIntervalAvg: 38 },
      },
      {
        type: contracts.EXERCISE_INTERVAL_TRAINER,
        score: 90,
        metrics: { largeIntervalAvg: 45 },
      },
    ])
    notesOff([
      [57, 41],
      [52, 32.4],
      [60, 24],
    ])
    return panel()
  },
  'one weak note': () => {
    notesOff([[57, 41]])
    return panel()
  },
  'small intervals': intervalsOff('small'),
  'intervals of a middle size': intervalsOff('medium'),
  'large intervals': intervalsOff('large'),
  'a week of practice': () => {
    practiced(1)
    return render(() => <CalendarHeatmap weeks={1} />).container
  },
  'the line of the last scores': () =>
    render(() => <SparklineChart data={[40, 62, 71]} />).container,
} satisfies Record<string, () => HTMLElement>

export type Screen = keyof typeof SCREENS
