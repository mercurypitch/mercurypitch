// ============================================================
// HomePlanCard — what a tap on a row, or on Change my answers, does
// ============================================================
//
// A row opens its stop the way the plan layer does, and no differently: the
// funnel is told, the stop is marked opened, a menu that hides the stop's room
// is made whole (and the person told), and the stop is entered. This file holds
// what the main-path case in HomePlanCard.test.tsx (a Learn row opens and is
// ticked) leaves out: the other kinds of row, the tick that follows an opening
// and the focus it keeps, the menu made whole, and the Start here row that is
// Home's own session. Last, the answered card's Change my answers, which opens
// the layer on the four questions and tells the funnel nothing (what the layer
// does in that mode is PlanLayer.test.tsx's).
//
// The stores are the real ones, put back between cases
// (plan-choices.fixture.ts). Only the edges are faked: enterStop, which would
// move the app and the browser (enter-stop.test.ts has its own cases, with
// widenMenuFor's), the toast, and the funnel's console.

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as NotificationsStoreModule from '@/stores/notifications-store'
import { practiceScope, setPracticeScope, setUiMode, uiMode, } from '@/stores/settings-store'
import type { PlanStop } from './build-plan'
import { buildPlan, planStops } from './build-plan'
import type * as EnterStopModule from './enter-stop'
import { enterStop } from './enter-stop'
import { HomePlanCard } from './HomePlanCard'
import { ago, answeredAgo, AUDITION, fresh, seeFirstValue, sent, SHORT_ON_TIME, STARTING, } from './plan-choices.fixture'
import { PLAN_PLACES } from './plan-copy'
import { PLAN_ELSEWHERE } from './plan-elsewhere.messages'
import { PLAN_OPENED_KEY } from './plan-keys'
import { markPlanShown, planLayerMode, stopOpened } from './plan-store'

const mocks = vi.hoisted(() => ({
  showNotification: vi.fn<(message: string) => void>(),
  /** What Home does for its own session: HomePage's, which this file never renders. */
  onHomeSession: vi.fn<() => void>(),
}))

vi.mock('./enter-stop', async (importOriginal) => ({
  ...(await importOriginal<typeof EnterStopModule>()),
  enterStop: vi.fn(),
}))

vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<typeof NotificationsStoreModule>()),
  showNotification: mocks.showNotification,
}))

// ── Fixtures ───────────────────────────────────────────────────────────

const [START, LEARN, PLAY] = planStops(buildPlan(AUDITION))
const STOPS: Record<'start' | 'learn' | 'play', PlanStop> = {
  start: START,
  learn: LEARN,
  play: PLAY,
}

const mount = (): HTMLElement =>
  render(() => <HomePlanCard onHomeSession={mocks.onHomeSession} />).container

/** The row for a kind of stop, wherever it stands on the page. */
function row(kind: PlanStop['kind']): HTMLElement {
  const el = document.querySelector<HTMLElement>(`[data-kind="${kind}"]`)
  if (el === null) throw new Error(`No ${kind} row is on screen`)
  return el
}
const tick = (el: HTMLElement): HTMLElement | null =>
  within(el).queryByRole('img', { name: 'Done' })
const tap = (el: HTMLElement): void => {
  fireEvent.click(el)
}

beforeEach(() => {
  vi.clearAllMocks()
  // The funnel logs each event it is told about.
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  fresh()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

// ── Opening a stop ─────────────────────────────────────────────────────

describe('opening a stop', () => {
  // Learn is the main-path case, in HomePlanCard.test.tsx.
  it.each(['start', 'play'] as const)(
    'the %s row tells the funnel its own kind, marks its stop opened and enters it',
    (kind) => {
      answeredAgo(1)
      mount()

      tap(row(kind))

      expect(sent()).toEqual([`plan_stop_${kind}`])
      expect(stopOpened(STOPS[kind].dest)).toBe(true)
      expect(JSON.parse(localStorage.getItem(PLAN_OPENED_KEY) ?? '[]')).toEqual(
        [STOPS[kind].dest],
      )
      expect(enterStop).toHaveBeenCalledExactlyOnceWith(STOPS[kind])
    },
  )

  it('has a song and what comes after it for a singer who wants one, each told as itself', () => {
    answeredAgo(1, { ...AUDITION, q2: 'song', q3: ['tune'], q4: [] })
    mount()
    const kicker = (kind: PlanStop['kind']): string | null | undefined =>
      row(kind).querySelector('[data-part="kind"]')?.textContent
    expect([kicker('start'), kicker('after')]).toEqual(['Start here', 'Then'])

    tap(row('start'))
    tap(row('after'))

    expect(sent()).toEqual(['plan_stop_start', 'plan_stop_after'])
    expect(vi.mocked(enterStop).mock.calls.map(([stop]) => stop)).toEqual([
      expect.objectContaining({ dest: 'karaokeNight', verse: true }),
      expect.objectContaining({ dest: 'sing' }),
    ])
  })

  it('does not tick a room that finishes on a first value just because it was opened', () => {
    answeredAgo(1)
    mount()

    tap(row('start'))

    expect(stopOpened('sing')).toBe(true)
    expect(tick(row('start'))).toBeNull()
  })

  it('keeps the row, and the focus on it, when its tick lands', () => {
    answeredAgo(1)
    mount()
    const learn = row('learn')
    learn.focus()
    expect(document.activeElement).toBe(learn)

    tap(learn)

    expect(tick(learn)).not.toBeNull()
    expect(row('learn')).toBe(learn)
    expect(document.activeElement).toBe(learn)
  })

  it('goes away when the stop that was left is opened', () => {
    seeFirstValue('sing')
    answeredAgo(1, STARTING)
    const container = mount()
    expect(row('learn').querySelector('[data-part="room"]')?.textContent).toBe(
      'Lesson 1',
    )
    expect(tick(row('start'))).not.toBeNull()

    tap(row('learn'))

    expect(enterStop).toHaveBeenCalledTimes(1)
    expect(container).toBeEmptyDOMElement()
  })
})

// ── A menu that hides the room ─────────────────────────────────────────

describe('opening a stop the menu hides', () => {
  // The menu is piano's and Start here is the Sing room: the row is on Home
  // (Start here is never dropped by the menu), and the room is not in the menu.
  it('shows every room again first, says so once, and only then enters the stop', () => {
    setPracticeScope('piano')
    answeredAgo(1)
    mount()
    const asWhenEntered: { scope: string; told: unknown[][] }[] = []
    vi.mocked(enterStop).mockImplementationOnce(() => {
      asWhenEntered.push({
        scope: practiceScope(),
        told: [...mocks.showNotification.mock.calls],
      })
    })

    tap(row('start'))

    expect(asWhenEntered).toEqual([
      { scope: 'all', told: [[PLAN_ELSEWHERE.menuWhole]] },
    ])
    expect(mocks.showNotification).toHaveBeenCalledTimes(1)
    expect(enterStop).toHaveBeenCalledExactlyOnceWith(START)
  })

  it('leaves a menu that shows the room as it is, and says nothing', () => {
    setPracticeScope('singing')
    answeredAgo(1)
    mount()

    tap(row('start'))

    expect(practiceScope()).toBe('singing')
    expect(mocks.showNotification).not.toHaveBeenCalled()
    expect(enterStop).toHaveBeenCalledExactlyOnceWith(START)
  })

  it('changes nothing, and says nothing, in Simple mode', () => {
    setUiMode('simple')
    answeredAgo(1)
    mount()

    tap(row('start'))

    expect([practiceScope(), uiMode()]).toEqual(['all', 'simple'])
    expect(mocks.showNotification).not.toHaveBeenCalled()
    expect(enterStop).toHaveBeenCalledExactlyOnceWith(START)
  })

  it('changes nothing, and says nothing, for a stop that is a page', () => {
    setPracticeScope('piano')
    answeredAgo(1)
    mount()

    tap(row('play'))

    expect(practiceScope()).toBe('piano')
    expect(mocks.showNotification).not.toHaveBeenCalled()
    expect(enterStop).toHaveBeenCalledExactlyOnceWith(PLAY)
  })
})

// ── Today's session, which is Home's own ───────────────────────────────

describe("the Start here row that is today's session", () => {
  // Short on time, the first stop is Home's session, and the card is on Home:
  // entering the Home tab would go nowhere. The card hands the session to Home.
  it('hands the session to Home, which starts it, and enters no stop', () => {
    answeredAgo(1, SHORT_ON_TIME)
    mount()
    expect(row('start').dataset.dest).toBe('homeSession')

    tap(row('start'))

    expect(mocks.onHomeSession).toHaveBeenCalledTimes(1)
    expect(enterStop).not.toHaveBeenCalled()
  })

  it('still tells the funnel and marks the stop opened, as any row does', () => {
    answeredAgo(1, SHORT_ON_TIME)
    mount()

    tap(row('start'))

    expect(sent()).toEqual(['plan_stop_start'])
    expect(stopOpened('homeSession')).toBe(true)
  })

  it('is the only row that asks Home for anything: another Start here row enters its stop', () => {
    answeredAgo(1)
    mount()

    tap(row('start'))

    expect(mocks.onHomeSession).not.toHaveBeenCalled()
    expect(enterStop).toHaveBeenCalledExactlyOnceWith(START)
  })
})

// ── Change my answers ──────────────────────────────────────────────────

describe('Change my answers', () => {
  const change = (): HTMLElement | null =>
    screen.queryByRole('button', { name: PLAN_PLACES.changeAnswers })

  it('stands in the answered card, under its rows', () => {
    answeredAgo(1)

    const card = within(mount()).getByRole('region', { name: 'Your plan' })

    expect(
      within(card).getByRole('button', { name: PLAN_PLACES.changeAnswers }),
    ).toBe(change())
    for (const kind of ['start', 'learn', 'play'] as const) {
      expect(row(kind).compareDocumentPosition(change()!)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
    }
  })

  it('opens the plan layer on the four questions, with the answers given', () => {
    answeredAgo(1)
    mount()

    tap(change()!)

    expect(planLayerMode()).toBe('change')
  })

  it('tells the funnel nothing and enters no stop', () => {
    answeredAgo(1)
    mount()

    tap(change()!)

    expect(sent()).toEqual([])
    expect(enterStop).not.toHaveBeenCalled()
  })

  it('is not on the ask, which keeps its Start', () => {
    markPlanShown('layer', ago(1))

    mount()

    expect(change()).toBeNull()
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument()
  })
})
