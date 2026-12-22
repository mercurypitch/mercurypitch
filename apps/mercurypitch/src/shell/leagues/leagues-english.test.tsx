// ============================================================
// The Leagues screen in English, word for word
// ============================================================
//
// The screen read from the top: signed out, with a league and the ladder,
// with a league kept on the phone and its board not read yet, with a board
// nobody is on, and with none to show and why. Each group's title is said
// twice, as its name and over it. Written before the English moved into
// messages, and left as it was by the move, so a word that read differently
// after it fails here.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const held = vi.hoisted(() => ({
  signedIn: true,
  me: null as unknown,
  reading: false,
  failed: false,
}))

vi.mock('../settings/account-state', () => ({
  accountSignedIn: () => held.signedIn,
}))

vi.mock('@/db/services/user-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getUserId: () => 'acc-1',
}))

vi.mock('@/db/services/league-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  msUntilNextCut: () => 2 * 86_400_000,
}))

vi.mock('./league-store', () => ({
  leagueCard: () => held.me,
  leagueLadder: () => LADDER,
  leagueReadFailed: () => held.failed,
  leagueReading: () => held.reading,
  leagueReadThisWeek: () => true,
  refreshLeague: vi.fn(async () => undefined),
}))

import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { wordsIn } from '../words-for-test'
import { EMPTY_LEAGUE, KEPT_LEAGUE, LADDER, LEAGUE } from './leagues.fixture'
import { LeaguesScreen } from './LeaguesScreen'

const THE_LADDER = [
  '[The ladder]',
  'The ladder',
  'Mystery league',
  'Nobody moves up to this rung',
  'Skyvox',
  'Reach Skyvox to unveil its trophy',
  'Sparkwing',
  'Your league',
  'Mercling',
]

/** The ladder with no league of the singer's: every rung above is veiled. */
const LADDER_ALONE = [
  '[The ladder]',
  'The ladder',
  'Mystery league',
  'Nobody moves up to this rung',
  'Skyvox',
  'Reach Skyvox to unveil its trophy',
  'Sparkwing',
  'Reach Sparkwing to unveil its trophy',
  'Mercling',
]

const HERO = ['Your league', 'Sparkwing', '2nd of 3 this week, 1 point']

const THIS_WEEK = [
  '[This week]',
  'This week',
  'Holding your rung',
  'The top 1 with points move up to Skyvox.',
  'The bottom 1 drop to Mercling.',
  'The next cut is in 2 days',
]

let view: RenderedShell | null = null

function said(over: Partial<typeof held> = {}): string[] {
  Object.assign(held, over)
  view = renderShell(() => <LeaguesScreen />)
  return wordsIn(view.container)
}

beforeEach(() => {
  Object.assign(held, {
    signedIn: true,
    me: LEAGUE,
    reading: false,
    failed: false,
  })
})

afterEach(() => {
  view?.unmount()
  view = null
})

describe('the Leagues screen, word for word', () => {
  it('says why to sign in, over the ladder', () => {
    expect(said({ signedIn: false, me: null })).toEqual([
      'Climb a rung every week',
      'Leagues are for registered singers. Practice earns points through the week, and every Monday the top of each league moves up.',
      'Sign in',
      ...LADDER_ALONE,
    ])
  })

  it("says the singer's league, its week, its standings and the ladder", () => {
    expect(said()).toEqual([
      ...HERO,
      ...THIS_WEEK,
      '[Standings]',
      'Standings',
      '1',
      'Ana',
      '120 points',
      '[More about Ana]',
      'Above this line, up to Skyvox',
      '2',
      'Maya',
      'You',
      '1 point',
      'Below this line, down to Mercling',
      '3',
      'Luka',
      '0 points',
      ...THE_LADDER,
    ])
  })

  it('says the standings are loading, and what a kept league waits for', () => {
    expect(said({ me: KEPT_LEAGUE, reading: true })).toEqual([
      ...HERO,
      ...THIS_WEEK,
      '[Standings]',
      'Standings',
      'Loading the standings',
      ...THE_LADDER,
    ])
    view?.unmount()
    expect(said({ me: KEPT_LEAGUE, reading: false })).toEqual([
      ...HERO,
      ...THIS_WEEK,
      '[Standings]',
      'Standings',
      'The standings show once this phone can reach them.',
      ...THE_LADDER,
    ])
  })

  it('says what opens a board nobody is on', () => {
    expect(said({ me: EMPTY_LEAGUE })).toEqual([
      'Your league',
      'Sparkwing',
      'No points yet this week',
      '[This week]',
      'This week',
      ...THIS_WEEK.slice(3),
      '[Standings]',
      'Standings',
      'Nobody has scored this week yet. Finish an exercise or a challenge to open the board.',
      ...THE_LADDER,
    ])
  })
})

describe('the Leagues screen with no league to show, word for word', () => {
  it('says the read got no answer, whole, and offers another', () => {
    expect(said({ me: null, failed: true })).toEqual([
      'Could not load your league. Check the connection and try again.',
      'Try again',
      ...LADDER_ALONE,
    ])
    expect(document.querySelector('strong')?.textContent).toBe(
      'Could not load your league.',
    )
  })

  it('says it is loading, and why a singer has none', () => {
    const none = (over: Partial<typeof held>): string[] => {
      const lines = said(over)
      view?.unmount()
      return lines.slice(0, lines.length - LADDER_ALONE.length)
    }

    expect([
      none({ me: null, reading: true }),
      none({
        me: { eligible: false, reason: 'unavailable' },
        reading: false,
      }),
      none({ me: { eligible: false, reason: 'anonymous' } }),
    ]).toEqual([
      ['Loading your league'],
      ['Leagues are not on this server yet.'],
      ['Leagues are for registered singers.'],
    ])
  })
})
