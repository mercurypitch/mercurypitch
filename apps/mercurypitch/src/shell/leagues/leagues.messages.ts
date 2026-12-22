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
  // highest rung nobody does.
  topMove: plural({ other: 'The top {n} with points move up a rung.' }),
  topMoveTo: plural({ other: 'The top {n} with points move up to {rung}.' }),
  highest: 'The highest rung there is: hold it.',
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
  standingsLater: 'The standings show once this phone can reach them.',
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

export const LEAGUES = /* @__PURE__ */ defineCopy('i18n:leagues', EN)
