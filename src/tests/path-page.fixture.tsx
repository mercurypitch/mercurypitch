// ============================================================
// The Path page, the card of each week, and the way in from Home
// ============================================================
//
// The guided path in both of its views, from before the climb begins to its
// end; the card of a week in each of its states; and the card on Home that
// leads there. The English pins and the pseudo-language walk read the same
// screens.
//
// The climb is walked with the store's own steps, a practice day at a time.
// What the server publishes for a week answers from here. A test that mounts
// these stands `IS_DEV` off: the page draws a bar of switches for its authors
// on a development server, and no visitor sees it.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { AscentCard } from '@/features/path/AscentCard'
import { ASCENT_ID, DAYS_PER_WEEK } from '@/features/path/path-content'
import { recordPathPracticeDay, resetAscent, setPathFreeRoam, startAscent, } from '@/features/path/path-progress'
import type { PathView } from '@/features/path/path-view'
import { setPathView } from '@/features/path/path-view'
import { loadSharedRoutine, useDailyRoutine, } from '@/features/routines/use-daily-routine'
import { restoreSeedZenExercises, ZEN_EXERCISES, } from '@/features/zen/exercise-catalog'
import { refreshGuidedContent, resetGuidedContent, } from '@/features/zen/guided-content-store'
import * as GuidedExercises from '@/features/zen/guided-exercise-service'
import PathPage from '@/pages/PathPage'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { setPendingDrill } from '@/stores/ui-store'

/** Past what the server answers, which is there at once. */
const settled = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0))

/** What stands on these screens as it came from the server. */
export const NAMES = {
  lesson: 'Sunday Sirens',
}

/** Puts back what a screen left behind it. Call it after each. */
export async function clearAway(): Promise<void> {
  cleanup()
  await settled()
  resetAscent()
  setPathFreeRoam(false)
  setPathView('ascent')
  useDailyRoutine().reset()
  resetGuidedContent()
  restoreSeedZenExercises()
  resetNotifications()
  setPendingDrill(null)
  localStorage.clear()
  vi.restoreAllMocks()
}

// ── The climb ──────────────────────────────────────────────────────────

/** The climb with `days` practice days behind it, beside the one it begins
 *  with. */
const climbed = (days: number): void => {
  startAscent()
  for (let day = 1; day <= days; day++) recordPathPracticeDay(`day ${day}`)
}

/** How many of them go by before week `order` is the one in hand. */
const daysTo = (order: number): number =>
  order === 1 ? 0 : (order - 1) * DAYS_PER_WEEK - 1

const THE_END = daysTo(8)

/** What the server has published for the weeks: nothing, unless told. */
const published = (
  assignments: GuidedExercises.GuidedPathAssignment[] = [],
): void => {
  vi.spyOn(GuidedExercises, 'listPublishedGuidedExercises').mockResolvedValue(
    [],
  )
  vi.spyOn(GuidedExercises, 'listGuidedPathAssignments').mockResolvedValue({
    ok: true,
    data: assignments,
  })
}

/** The page in one of its two views, as it opens. */
const page = async (view: PathView): Promise<Element> => {
  // The test's page lays nothing out, and has no scrolling to a week.
  Element.prototype.scrollIntoView = () => undefined
  published()
  setPathView(view)
  const { container } = render(() => <PathPage />)
  await settled()
  return container
}

const part = (of: Element, selector: string): Element => {
  const found = of.querySelector(selector)
  if (found === null) throw new Error(`the page draws no ${selector}`)
  return found
}

/** The one card of a week that is open. */
const card = (of: Element): Element => part(of, '.path-week-card')

/** The card of week `order`, opened from the trail. */
const opened = async (order: number): Promise<Element> => {
  const trail = await page('ascent')
  const orbs = [...trail.querySelectorAll<HTMLElement>('[data-orb-center]')]
  // The trail climbs: the last week stands first.
  const orb = orbs[orbs.length - order]!
  if (orb.getAttribute('aria-expanded') !== 'true') fireEvent.click(orb)
  return card(trail)
}

/** The card of the week in hand, when that is week `order`. */
const inHand = (order: number): Promise<Element> => {
  climbed(daysTo(order))
  return opened(order)
}

// ── The day's practice ─────────────────────────────────────────────────

/** Today's session, four minutes of it. */
const session = (done: boolean): void => {
  loadSharedRoutine({
    id: 'today',
    name: 'Today',
    description: '',
    segments: [
      { type: 'warmup', durationSec: 60, config: { pattern: 'sirens' } },
      { type: 'exercise', durationSec: 180, config: { exercise: 'siren' } },
    ],
  })
  if (!done) return
  const routine = useDailyRoutine()
  routine.completeSegment()
  routine.completeSegment()
}

const practice = (done: boolean): Promise<Element> => {
  climbed(0)
  session(done)
  return opened(1)
}

/** The lesson the server has published for the first week, in an edition
 *  this build does not hold. `read` is whether that edition was read. */
const lesson = async (read: boolean): Promise<Element> => {
  const edition = { ...ZEN_EXERCISES[0], version: 7, title: NAMES.lesson }
  climbed(0)
  const assignment: GuidedExercises.GuidedPathAssignment = {
    id: 'sunday',
    createdAt: '2026-10-01T09:00:00.000Z',
    updatedAt: '2026-10-01T09:00:00.000Z',
    pathId: ASCENT_ID,
    weekNumber: 1,
    dayNumber: 0,
    slotNumber: 1,
    exerciseId: edition.id,
    exerciseVersion: edition.version,
  }
  published([assignment])
  vi.spyOn(GuidedExercises, 'getPublishedGuidedExercise').mockResolvedValue(
    edition,
  )
  await refreshGuidedContent()
  if (!read) restoreSeedZenExercises()
  return opened(1)
}

/** The card on Home that leads to the path. */
const onHome = (): Element => render(() => <AscentCard />).container

/** The list, with a day of the third week tapped that is behind the singer. */
const tapped = async (): Promise<Element> => {
  climbed(daysTo(3) + 2)
  const list = await page('path')
  fireEvent.click(part(list, '[data-path-day="3-1"]'))
  return card(list)
}

/** The third week of seven, two days into it. */
const midway = (view: PathView): Promise<Element> => {
  climbed(daysTo(3) + 2)
  return page(view)
}

/** Every screen, by what it shows. */
export const SCREENS = {
  'the trail before the climb': () => page('ascent'),
  'the trail on the first day': () => {
    climbed(0)
    return page('ascent')
  },
  'the trail in the third week': () => midway('ascent'),
  'the trail at the end': () => {
    climbed(THE_END)
    return page('ascent')
  },

  'the list before the climb': () => page('path'),
  'the list on the first day': () => {
    climbed(0)
    return page('path')
  },
  'the list in the third week': () => midway('path'),
  'the list at the end': () => {
    climbed(THE_END)
    return page('path')
  },
  'the list with every week open': () => {
    setPathFreeRoam(true)
    return page('path')
  },

  'the card of the first week': () => inHand(1),
  'the card of the second week': () => inHand(2),
  'the card of the third week': () => inHand(3),
  'the card of the fourth week': () => inHand(4),
  'the card of the fifth week': () => inHand(5),
  'the card of the sixth week': () => inHand(6),
  'the card of the seventh week': () => inHand(7),
  'the card of a day that was tapped': tapped,
  'the card of a week that is done': () => {
    climbed(daysTo(2))
    return opened(1)
  },
  'the card of a week that is not open yet': () => {
    climbed(0)
    return opened(5)
  },
  'the card of a week looked at ahead of time': () => {
    climbed(daysTo(2))
    setPathFreeRoam(true)
    return opened(5)
  },
  'the card with a session for today': () => practice(false),
  'the card with today’s session done': () => practice(true),
  'the card with a lesson from the server': () => lesson(true),
  'the card with a lesson that was not read': () => lesson(false),

  'the card on Home before the climb': onHome,
  'the card on Home in the second week': () => {
    climbed(daysTo(2) + 3)
    return onHome()
  },
  'the card on Home at the end': () => {
    climbed(THE_END)
    return onHome()
  },
} satisfies Record<string, () => Element | Promise<Element>>

export type Screen = keyof typeof SCREENS

/** Each notice the page raises: opens the screen, and gives back the press. */
export const NOTICES = {
  'today’s session is run once more': async () => {
    const today = await practice(true)
    return () => (part(today, '.path-cta') as HTMLButtonElement).click()
  },
} satisfies Record<string, () => Promise<() => void>>

/** What the notices on the screen say. */
export const raised = (): string[] =>
  notifications().map((notice) => notice.message)
