// ============================================================
// The Leagues screen in the pseudo-language: what is left in English
// ============================================================
//
// The screen at each thing it can show, opened in English and then turned
// to the pseudo-language, and each line it can build, with a rung's name in
// it and without: every word it writes itself comes through the language
// layer (leagues.messages.ts, with a place and the mystery rung from
// league-board.messages.ts), so none is left in plain English. What still
// reads the same is named below: the rungs' names, kept in English in every
// language, the singers', and the words of another surface. A line that
// holds a message of its own (a place, points, the time to the cut) is
// bracketed twice, so the sweep is the one that reads it so.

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

vi.mock('./league-store', () => ({
  leagueCard: () => held.me,
  leagueLadder: () => LADDER,
  leagueReadFailed: () => held.failed,
  leagueReading: () => held.reading,
  leagueReadThisWeek: () => true,
  refreshLeague: vi.fn(async () => undefined),
}))

import { setAppLocale } from '@/lib/i18n/locale'
import { outsideMessages, plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { wordsIn } from '../words-for-test'
import { boardLine, nextCutLine, placeLine, pointsWord, rulesLines, rungLine, rungName, zoneLine, } from './league-lines'
import { EMPTY_LEAGUE, KEPT_LEAGUE, LADDER, LEAGUE } from './leagues.fixture'
import { LeaguesScreen } from './LeaguesScreen'

/**
 * What stays as it is: the rungs' names, the singers', and the first words of
 * a row's "..." ("More about Ana"), which are the button's own
 * (SingerMoreButton.tsx) and move with it.
 */
const NAMES = [
  'Mercling',
  'Sparkwing',
  'Skyvox',
  'Ana',
  'Maya',
  'Luka',
  'More about',
]

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

let view: RenderedShell | null = null

/**
 * What the screen, opened in English, still says in English once the app
 * turns to the pseudo-language, and how many lines it says then.
 */
function leftInEnglish(over: Partial<typeof held>): {
  left: string[]
  lines: number
} {
  view?.unmount()
  Object.assign(held, { me: LEAGUE, reading: false, failed: false }, over)
  const opened = renderShell(() => <LeaguesScreen />)
  view = opened
  setAppLocale('en-XA')
  const found = {
    left: plainEnglish(opened.container, { names: NAMES }),
    lines: wordsIn(opened.container).length,
  }
  setAppLocale('en')
  return found
}

beforeEach(() => {
  held.signedIn = true
})

afterEach(() => {
  view?.unmount()
  view = null
})

/** The ladder: its title twice, as a name and over it, and its four rungs. */
const LADDER_LINES = 9

describe('the Leagues screen in the pseudo-language', () => {
  it('leaves nothing but the rungs’ and the singers’ names in English', () => {
    // The league, its week, three singers (with the one's "...", the other's
    // "You" and the two lines where the zones end), then the ladder.
    expect(leftInEnglish({})).toEqual({
      left: [],
      lines: 3 + 6 + 2 + 13 + LADDER_LINES,
    })
  })

  it('leaves nothing in English for a league kept on the phone', () => {
    const kept = { left: [], lines: 3 + 6 + 3 + LADDER_LINES }

    expect(leftInEnglish({ me: KEPT_LEAGUE, reading: true })).toEqual(kept)
    expect(leftInEnglish({ me: KEPT_LEAGUE, reading: false })).toEqual(kept)
    // Nobody on the board, and no zone for the singer to be in.
    expect(leftInEnglish({ me: EMPTY_LEAGUE })).toEqual({
      left: [],
      lines: 3 + 5 + 3 + LADDER_LINES,
    })
  })

  it('leaves nothing in English with no league to show', () => {
    expect(
      [
        { signedIn: false, me: null },
        { signedIn: true, me: null, failed: true },
        { me: null, reading: true },
        { me: { eligible: false, reason: 'unavailable' } },
        { me: { eligible: false, reason: 'anonymous' } },
      ].map(leftInEnglish),
    ).toEqual([
      { left: [], lines: 3 + LADDER_LINES },
      { left: [], lines: 2 + LADDER_LINES },
      { left: [], lines: 1 + LADDER_LINES },
      { left: [], lines: 1 + LADDER_LINES },
      { left: [], lines: 1 + LADDER_LINES },
    ])
  })
})

describe("the Leagues screen's lines in the pseudo-language", () => {
  it('says every line a league can be told in through the layer', () => {
    const near = { up: LADDER[2], down: LADDER[0] }
    const alone = { up: undefined, down: undefined }
    setAppLocale('en-XA')
    const lines = [
      pointsWord(1),
      pointsWord(120),
      placeLine(LEAGUE),
      placeLine({ ...LEAGUE, rank: null }),
      zoneLine('promote', near),
      zoneLine('promote', alone),
      zoneLine('demote', near),
      zoneLine('demote', alone),
      zoneLine('hold', near),
      ...rulesLines(LADDER[1], near),
      ...rulesLines(LADDER[1], alone),
      ...rulesLines({ ...LADDER[1], promoteCount: 0, relegateCount: 0 }, near),
      nextCutLine(2 * 86_400_000),
      boardLine('promote', 'Skyvox'),
      boardLine('promote', undefined),
      boardLine('demote', 'Mercling'),
      boardLine('demote', undefined),
      rungName(LADDER[3]),
      rungLine(LADDER[3], 2, false),
      rungLine(LADDER[1], 2, true),
      rungLine(LADDER[2], 2, false),
    ]
    setAppLocale('en')

    expect(lines).toHaveLength(24)
    for (const line of lines) {
      expect(line).toMatch(PSEUDO)
      expect(outsideMessages(line ?? '').trim()).toBe('')
    }
  })
})
