// ============================================================
// What the app reads in a singer's practice, in the pseudo-language
// ============================================================
//
// Every screen of practice-suggestions.fixture.tsx, opened in English and
// turned with it up, and the lines it makes for others: a day on the calendar
// and the notice of a level that moved. The walk is held to every message, so
// one that nothing here says would be named.

import { afterAll, afterEach, beforeEach, describe, expect, it, vi, } from 'vitest'

vi.mock('../practice-activity', async (original) => ({
  ...(await original<object>()),
  usePracticeActivity: vi.fn(),
}))
vi.mock('../practice-suggestions.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:practice-suggestions',
    'PRACTICE_SUGGESTIONS',
    original,
  ),
)
vi.mock('../practice-activity.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:practice-activity',
    'PRACTICE_ACTIVITY',
    original,
  ),
)

import { formatDate } from '@/lib/i18n/format'
import { setAppLocale } from '@/lib/i18n/locale'
import { turned } from '@/tests/helpers/language-turned'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import type { Screen } from './practice-suggestions.fixture'
import { clearAway, clockRunsAgain, EVERY_ID, levelMoved, ofToday, SCREENS, weakestIs, } from './practice-suggestions.fixture'

const EVERY = Object.keys(SCREENS) as Screen[]

/** The week of May 2026 on the calendar as the language layer writes it: the
 *  names of three days, and the day of every square. */
const WEEK = [
  ...[4, 6, 8].map((day) =>
    formatDate(new Date(2026, 4, day), { weekday: 'short' }),
  ),
  ...[3, 4, 5, 6, 7, 8, 9].map((day) =>
    formatDate(new Date(2026, 4, day), { dateStyle: 'medium' }),
  ),
]

/** A day of each kind: none of it, and some of everything. */
const DAYS = [
  () => ofToday(0),
  () => ofToday(1, 80, ['practice']),
  () => ofToday(4, 92, ['weekly', 'challenge', 'exercise']),
]

/** Scores that move a level up, and down. */
const MOVES = [95, 20]

beforeEach(() => {
  clearAway()
  setAppLocale('en')
})
afterEach(clearAway)
afterAll(clockRunsAgain)

describe("what the app reads in a singer's practice, in the pseudo-language", () => {
  it.each(EVERY)('turns %s', (name) => {
    const [before, after, plain] = turned(SCREENS[name](), WEEK)
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it.each(EVERY_ID)(
    'turns the drill offered when %s is the weakest',
    (type) => {
      const [before, after, plain] = turned(weakestIs(type))
      expect(before).toBeGreaterThan(0)
      expect(after).toBe(before)
      expect(plain).toEqual([])
    },
  )

  it('writes the day of a square the way the language writes a date', () => {
    const squares = SCREENS['a week of practice']()
    expect(squares.textContent).toContain('2026-05-08: 1 session')

    setAppLocale('de')

    expect(squares.textContent).toContain('08.05.2026: 1 session')
    expect(squares.textContent).not.toContain('2026-05-')
  })

  it('says what a day on the calendar held', () => {
    setAppLocale('en-XA')
    for (const day of DAYS) {
      const said = day()
      expect(said).not.toBe('')
      expect(holdsPlain(said), said).toBe(false)
      clearAway()
    }
  })

  it.each(MOVES)('says that a level moved, at %i', (score) => {
    setAppLocale('en-XA')
    const said = levelMoved(score)
    expect(said).toHaveLength(1)
    expect(holdsPlain(said[0]!), said[0]).toBe(false)
  })

  it('has no message that none of these shows', () => {
    forgetAsked()
    const all: (() => unknown)[] = [
      ...EVERY.map((name) => SCREENS[name]),
      ...EVERY_ID.map((type) => () => weakestIs(type)),
      ...DAYS,
      ...MOVES.map((score) => () => levelMoved(score)),
    ]
    for (const show of all) {
      clearAway()
      show()
    }
    expect(neverAsked('i18n:practice-suggestions')).toEqual([])
    expect(neverAsked('i18n:practice-activity')).toEqual([])
  })
})
