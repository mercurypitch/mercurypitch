// ============================================================
// The Leagues screen, the messages
// ============================================================
//
// TRANSLATOR NOTE. A league is a group of singers who earn points by
// practicing, for one week. The leagues are the rungs of a ladder, one above
// the other: at the week's cut, every Monday, the top of each league moves up
// a rung and the bottom drops one. The screen shows the singer's league with
// their place in it, the week's rules, the standings of everyone in it, and
// the ladder.
//
//   a rung        one league as a step of the ladder. The six have names of
//                 their own ("Sparkwing"), sent by the server and kept in
//                 English in every language. `{rung}` is that name, as in
//                 "On course to move up to Skyvox": each sentence with it has
//                 a second one without, for before the ladder is read
//   the cut       the moment the week closes and the moves are made
//   to drop       to go down a rung
//   points        what practice earns
//
// `{rung}` never needs an article or a plural. "This phone" is the device in
// hand.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── With no account ──
  // The card's title over what a league is, and the button that opens the
  // sign-in sheet.
  invite: 'Climb a rung every week',
  inviteBody:
    'Leagues are for registered singers. Practice earns points through the week, and every Monday the top of each league moves up.',
  signIn: 'Sign in',

  // ── No league to show, and why ──
  // The server the app talks to has none.
  unavailable: 'Leagues are not on this server yet.',
  registeredOnly: 'Leagues are for registered singers.',
  loading: 'Loading your league',
  // The read got no answer: two sentences, the first in bold.
  failedLead: 'Could not load your league.',
  failedRest: 'Check the connection and try again.',
  tryAgain: 'Try again',

  // ── The singer's league ──
  // Over the league's name, in small capitals, and under its name on the
  // ladder.
  yours: 'Your league',
  // Under the name. `{place}` is the singer's place, "4th"
  // (league-board.messages.ts), `{size}` how many singers the league has, and
  // `{points}` the count below: "4th of 23 this week, 120 points".
  place: '{place} of {size} this week, {points}',
  // The singer's points, and each singer's in the standings.
  points: plural({ one: '{n} point', other: '{n} points' }),
  noPoints: 'No points yet this week',

  // ── This week: a line each, where the singer is headed and the rules ──
  thisWeek: 'This week',
  // If the week ended now: up, down, or neither.
  movingUp: 'On course to move up a rung',
  movingUpTo: 'On course to move up to {rung}',
  dropping: 'On course to drop a rung',
  droppingTo: 'On course to drop to {rung}',
  holding: 'Holding your rung',
  // Who moves up: `{n}` singers at most, and only those with points. On the
  // highest rung a singer can reach nobody does: the one above it on the
  // ladder, the mystery rung, is nobody's.
  topMove: plural({ other: 'The top {n} with points move up a rung.' }),
  topMoveTo: plural({ other: 'The top {n} with points move up to {rung}.' }),
  highest: 'The highest rung you can reach: hold it.',
  // Who drops: the last `{n}` singers. From the first rung nobody does.
  bottomDrop: plural({ other: 'The bottom {n} drop a rung.' }),
  bottomDropTo: plural({ other: 'The bottom {n} drop to {rung}.' }),
  nobodyDrops: 'Nobody drops from this rung.',
  // `{time}` is a length of time in words, "2 days" or "less than an hour"
  // (duration-words.messages.ts), written there in the form your language
  // uses after "in".
  nextCut: 'The next cut is in {time}',

  // ── The standings ──
  standings: 'Standings',
  // Beside the singer's own name in the list.
  you: 'You',
  // A thin line across the list where the singers who move up end, and
  // another where those who drop begin. "This line" is the line drawn there.
  aboveLine: 'Above this line, up a rung',
  aboveLineTo: 'Above this line, up to {rung}',
  belowLine: 'Below this line, down a rung',
  belowLineTo: 'Below this line, down to {rung}',
  loadingStandings: 'Loading the standings',
  // The phone keeps the league and not the list, so with no connection the
  // league shows and this stands for the list.
  standingsLater: 'The standings show here once they load.',
  // A challenge is a Legend, or a melody another singer shared to sing.
  nobodyYet:
    'Nobody has scored this week yet. Finish an exercise or a challenge to open the board.',

  // ── The ladder, highest rung first ──
  ladder: 'The ladder',
  // Under the mystery rung (league-board.messages.ts), which nobody reaches.
  nobodyMovesUp: 'Nobody moves up to this rung',
  // Under a rung above the singer's, drawn as a trophy under a veil.
  reach: 'Reach {rung} to unveil its trophy',
} as const

export type LeaguesMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the room its box leaves the words (its row, less its
 * padding) over the wider of an English and a Spanish sample's average
 * character, in the slot's font (Inter). What is not here wraps, the line
 * across the standings included.
 *
 *   signIn        the card's button: 272 px of 600 at 17 px (8.54 px a
 *                 character)
 *   tryAgain      across the screen: 306 px of the same
 *   thisWeek, standings, ladder
 *                 a group's title: 322 px of 500 at 13 px in capitals, 0.04 em
 *                 apart (8.45)
 *   points        a row of the standings: 14 drawn of 400 at 14 px (6.88)
 *                 leave the name beside it 124 px, and a longer name ends in
 *                 "…". `{n}` draws 5 digits at most and counts 3, so 12
 *   you           the chip beside the singer's own name in that row: 36 px of
 *                 600 at 13 px (6.53), as the Legend's tag
 */
const BUDGETS = {
  signIn: 31,
  tryAgain: 35,
  thisWeek: 38,
  standings: 38,
  ladder: 38,
  points: 12,
  you: 5,
} as const

export const LEAGUES = /* @__PURE__ */ defineCopy(
  'i18n:leagues',
  EN,
  {
    es: () => import('./leagues.messages.es'),
    de: () => import('./leagues.messages.de'),
    fr: () => import('./leagues.messages.fr'),
    it: () => import('./leagues.messages.it'),
    hr: () => import('./leagues.messages.hr'),
  },
  { budgets: BUDGETS },
)
