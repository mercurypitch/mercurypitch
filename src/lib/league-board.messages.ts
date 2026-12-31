// ============================================================
// The league board, the messages: a place, and the mystery rung
// ============================================================
//
// TRANSLATOR NOTE. Singers climb a ladder of leagues, a rung a week. The six
// rungs have names of their own ("Mercling" to "Mercapex"), kept in English
// and sent by the server. Above them stands a seventh nobody can reach yet,
// drawn as a trophy under a veil: the server calls it "???", and the app
// names it for what it is.

import { defineCopy, ordinal } from '@/lib/i18n/copy'

const EN = {
  // The rung with no name yet, on the ladder. It promises nothing: no word
  // on what it may become, or when.
  mysteryRung: 'Mystery league',
  // The singer's place in their league, read inside a sentence: "4th of 23
  // this week, 120 points" (`place` in leagues.messages.ts). In a language
  // where a place agrees with a noun, it is a place in a row of singers.
  place: ordinal({ one: '{n}st', two: '{n}nd', few: '{n}rd', other: '{n}th' }),
} as const

export type LeagueBoardMessages = typeof EN

/**
 * The English as written, for the web's Leaderboard, which reads the mystery
 * rung's name as a plain string (`MYSTERY_RUNG_NAME` in league-board.ts)
 * until its own words move.
 */
export const LEAGUE_BOARD_ENGLISH: LeagueBoardMessages = EN

export const LEAGUE_BOARD = /* @__PURE__ */ defineCopy(
  'i18n:league-board',
  EN,
  {
    es: () => import('./league-board.messages.es'),
    de: () => import('./league-board.messages.de'),
    fr: () => import('./league-board.messages.fr'),
    it: () => import('./league-board.messages.it'),
    hr: () => import('./league-board.messages.hr'),
  },
)
