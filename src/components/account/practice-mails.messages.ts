// ============================================================
// Practice mails: the switch in Settings and the question on Home
// ============================================================
//
// TRANSLATOR NOTE. MercuryPitch can send a singer emails about their own
// practice: on the second and the seventh day, then on Mondays what the week
// before held. After a week without practice the week's challenge comes
// instead, and after four such weeks one last email. They come only to who
// said yes: with the box at sign-up (auth-modal.messages.ts), with the switch
// under Settings, Account, or to the question that stands once at the top of
// Home. The emails themselves are in English.
//
// Whoever says yes agrees to what stands there, and the words are kept with
// the yes. So each text says what comes and how often, and promises nothing
// the English doesn't.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── Settings, Account ──
  // Beside a box to tick, and the lines under it. The first is also the name
  // of the card on Home for a screen reader, and the second stands there too,
  // under the question.
  title: 'Practice mails',
  about:
    "Two in your first week, then one a week at most: what you practiced, or that week's challenge. Every mail has a link that stops them.",
  // A note in the corner of the page, once the box was ticked or cleared.
  turnedOn: 'Practice mails turned on',
  turnedOff: 'Practice mails turned off',

  // ── Home, once ──
  // The question, its two buttons, and the name of the card's × button for a
  // screen reader, which says no as well.
  question: 'A mail on Mondays with what you practiced?',
  yes: 'Yes, please',
  no: 'No, thanks',
  close: 'Close',
} as const

export type PracticeMailsMessages = typeof EN

/**
 * The longest text each slot holds on a phone of 320 px, in Inter:
 *
 *   title               one line beside its box: 226 px of 400 at 13 px
 *   turnedOn, turnedOff two lines of a note, as in account-errors.messages.ts
 *   question            three lines of 190 px beside the × button, 600 at
 *                       15.6 px
 *   yes, no             two buttons on one row: 246 px for both with their
 *                       padding, 700 at 14.4 px
 */
const BUDGETS = {
  title: 34,
  turnedOn: 72,
  turnedOff: 72,
  question: 66,
  yes: 13,
  no: 13,
} as const

export const PRACTICE_MAILS = /* @__PURE__ */ defineCopy(
  'i18n:practice-mails',
  EN,
  {
    es: () => import('./practice-mails.messages.es'),
    de: () => import('./practice-mails.messages.de'),
    fr: () => import('./practice-mails.messages.fr'),
    it: () => import('./practice-mails.messages.it'),
    hr: () => import('./practice-mails.messages.hr'),
  },
  { budgets: BUDGETS },
)
