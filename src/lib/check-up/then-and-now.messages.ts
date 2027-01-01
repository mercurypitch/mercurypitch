// ============================================================
// Then and now, the messages: what a week of Check-ups moved
// ============================================================
//
// TRANSLATOR NOTE. The weekly Check-up is one short set of tasks that a
// singer sings again and again (check-up-name.messages.ts). After it, when
// the first is a week old or more, a panel lays the first week beside this
// one: the range, accuracy and steadiness of each, and what moved. The singer
// can send the same as a picture with Merc on it.
//
// Two rules hold every line here. A change that is small enough to be chance
// is "about the same" and gets no direction. And a fall is said as plainly as
// a rise: no praise, no regret, no word for better.
//
// The names of accuracy and steadiness, and "C3 to D5", are in
// src/lib/voiceprint.messages.ts.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The panel ──
  title: 'Then and now',
  // The two columns, each over its days ("5 Oct and 9 Oct").
  side: select({ then: 'Then', now: 'Now' }),
  // In a column, in place of a reading. The first: the notes of that take did
  // not make a range. The second: there was no such task in it, or nothing
  // to go by.
  noRange: 'No clean read',
  notMeasured: 'Not measured',

  // What moved, beside the reading's name ("Accuracy"). A range is wider or
  // narrower by so many semitones, the step from one piano key to the next.
  wider: plural({ one: '{n} semitone wider', other: '{n} semitones wider' }),
  narrower: plural({
    one: '{n} semitone narrower',
    other: '{n} semitones narrower',
  }),
  // A score that rose or fell by so many points of a hundred.
  up: 'Up {n}',
  down: 'Down {n}',
  // Too small a change to name: both scores, or both spans in semitones, the
  // earlier one first. Then the same on its own, which no screen shows today.
  sameScore: 'About the same, {then} and {now}',
  sameSpan: plural({ other: 'About the same, {then} and {n} semitones' }),
  aboutTheSame: 'About the same',

  // Under the changes: how often the singer practiced between the two.
  practice: plural({
    one: '{n} practice session in between',
    other: '{n} practice sessions in between',
  }),
  // For somebody with no account, since several people can sing in one
  // browser.
  thisBrowser:
    "These readings are this browser's. Anyone who sings on it adds to them.",

  // The buttons, and what stands under the second.
  share: 'Share then and now',
  singAgain: 'Sing it once more',
  better: 'Your Check-up keeps the better of your last two takes this week.',
  // Under them, after the first button: what became of the picture.
  delivered: select({
    shared: 'Shared.',
    downloaded: 'Saved as a picture.',
    failed: "The card couldn't be made. Try again.",
  }),
  // At the foot, with a button after it. The website's Home has the same
  // button under a singer's streak, beside "Not now" (home-page.messages.ts).
  staysHere:
    'Your Check-ups stay in this browser. A free account keeps every one, on every device.',
  createAccount: 'Create a free account',

  // ── The picture ──
  // What it claims, large, and the text sent beside it: `{link}` is an
  // address.
  claim: 'My Check-up, then and now',
  shareText: 'My Check-up, then and now: {link}',
  // Up to three facts, each a large figure with its words small under it. The
  // first kind has a reading of each week for its figure, "60" and "69", and
  // the change for its words: `wider`, `narrower` or one of these.
  scoreMoved: select({
    'accuracy-up': 'accuracy up {n}',
    'accuracy-down': 'accuracy down {n}',
    'steadiness-up': 'steadiness up {n}',
    'steadiness-down': 'steadiness down {n}',
  }),
  // Under how often the singer practiced. Write the words without the number.
  practiceUnder: plural({
    one: 'practice session in between',
    other: 'practice sessions in between',
  }),
  // Under a reading of this week, where no change is claimed.
  readingNow: select({
    range: 'range now',
    accuracy: 'accuracy now',
    steadiness: 'steadiness now',
  }),
} as const

export type ThenAndNowMessages = typeof EN

/**
 * The longest text each tight slot holds. On the panel: at 390 px, where a
 * line is 312 px wide, by drawing English and Spanish in the web build in the
 * device's own font, here Inter. On the picture, whose own renderer wraps a
 * line and cuts what is past the last with "…": a thousand runs of the app's
 * Spanish words of that length all stood whole.
 *
 *   title         700 at 21.6 px (10.6 px a character)
 *   side          in a column of 125 px, 700 at 16 px (7.9 px)
 *   noRange,      the same column, 600 at 15.2 px (7.4 px)
 *   notMeasured
 *   up, down      beside a reading's name of 21, 600 at 14.7 px (7.2 px)
 *   sameScore,    the same, on a line of its own under the name: 42, and the
 *   sameSpan      numbers are five shorter than their placeholders
 *   share,        a button, 600 at 15.2 px (7.4 px)
 *   singAgain
 *   createAccount a link, 600 at 13.6 px (6.6 px), which holds 45. On Home a
 *                 button of 600 at 11.84 px (5.8 px) that shares its row
 *   claim         on the picture, three lines of 916 px, Outfit 650 at 76 px
 *   scoreMoved,   there too, one of three columns: two lines of 278 px, Inter
 *   practiceUnder, 500 at 23 px. The panel draws the last two as well
 *   readingNow,
 *   wider,
 *   narrower
 */
const BUDGETS = {
  title: 27,
  side: 14,
  noRange: 15,
  notMeasured: 15,
  up: 19,
  down: 19,
  sameScore: 47,
  sameSpan: 47,
  share: 36,
  singAgain: 36,
  createAccount: 27,
  claim: 48,
  scoreMoved: 34,
  practiceUnder: 34,
  readingNow: 34,
  wider: 34,
  narrower: 34,
} as const

export const THEN_AND_NOW = /* @__PURE__ */ defineCopy(
  'i18n:then-and-now',
  EN,
  {
    es: () => import('./then-and-now.messages.es'),
    de: () => import('./then-and-now.messages.de'),
    fr: () => import('./then-and-now.messages.fr'),
    it: () => import('./then-and-now.messages.it'),
    hr: () => import('./then-and-now.messages.hr'),
  },
  { budgets: BUDGETS },
)
