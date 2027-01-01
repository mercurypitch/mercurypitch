// ============================================================
// The Check-up's card on the website's Home, the messages
// ============================================================
//
// TRANSLATOR NOTE. The weekly Check-up is one short set of tasks, 90 seconds
// long and always the same, so that a singer can lay this week's voice beside
// an earlier one (src/lib/check-up/check-up-name.messages.ts, which has its
// name). A week after the last one, Home shows this card: the name in small
// capitals, a title, a line under it and two buttons.
//
// "What moved" is what became different in the voice, for better or worse:
// no word here may say which.
//
// Under the buttons a singer with no account reads where the Check-ups are
// kept, with a link to make one. The two are the ones that stand under the
// comparison itself, `staysHere` and `createAccount` in
// src/lib/check-up/then-and-now.messages.ts.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The title and the line, in the second week after a Check-up. `{day}` is
  // the day of the last one, "19 October", with the year when it was not
  // this one.
  aWeekSince: 'A week since your last Check-up',
  sameAsOn: 'Sing the same 90 seconds as on {day}, and see what moved.',
  // The same two from two weeks on.
  lastOn: 'Your last Check-up was on {day}.',
  sameAgain: 'Sing the same 90 seconds again, and see what moved.',
  // The buttons. The first opens the page that listens. The second takes the
  // card away for a week.
  start: 'Start my Check-up',
  notThisWeek: 'Not this week',
} as const

export type HomeCheckUpMessages = typeof EN

/**
 * The longest text the two buttons hold in one row at 390 px, measured in the
 * web build: Inter 650 and 550 at 14.4 px (7.06 px a character). Their English
 * fills the row, so each has its length. More, and the second goes under the
 * first, as it does at 320 px, and the card is 52 px taller than the place
 * Home keeps for it (HomeCheckupCardMount.module.css).
 */
const BUDGETS = {
  start: 17,
  notThisWeek: 13,
} as const

export const HOME_CHECK_UP = /* @__PURE__ */ defineCopy(
  'i18n:home-check-up',
  EN,
  {},
  { budgets: BUDGETS },
)
