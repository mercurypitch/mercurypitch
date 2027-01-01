// ============================================================
// The feedback survey, the messages
// ============================================================
//
// TRANSLATOR NOTE. A small window of the website with two questions: who the
// visitor is, and what they were trying to do the last time the website got in
// their way. Both may be left out. It opens in two ways. Once, by itself, when
// somebody has used the website for a while, and then its way out waits for
// three seconds. And when they press "Share feedback" in Settings, Account.
//
//   the app       the website itself, which calls itself an app
//   got in        kept them from what they wanted to do
//   your way
//   a multi-      somebody who plays more than one instrument
//   instrument
//   musician
//
// "Mercury Pitch" is a name. The button that opens it is `feedback`
// (src/components/account/account-section.messages.ts), and `shareFeedback`
// and `notSentClosed` say its words again.
//
// The visitor is not asked for a name or an address here, and nothing in this
// file says what becomes of the answer.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── Its names, for a screen reader, never drawn ──
  // The window that opened by itself.
  quickSurvey: 'Quick survey',
  // The window that the visitor opened, by the words of the button.
  shareFeedback: 'Share feedback',
  // The × in its corner.
  close: 'Close survey',

  // ── Its head: a title and a line under it ──
  twoQuestions: 'Two questions',
  bothOptional: 'Both optional. One answer is enough.',
  // The same two, when the visitor opened it.
  shareYours: 'Share your feedback',
  whatWouldHelp:
    'Tell us what would make Mercury Pitch better. No account needed.',

  // ── The first question ──
  // It runs on into the five answers under it, each a button: "I am a…
  // Guitarist". A language that has to choose between "a" and "an", or
  // between the words for a man and a woman, may ask instead: "Who are you?"
  whoAmI: 'I am a…',
  // At its right: as many of them as fit.
  pickAny: 'Pick any',
  role: select({
    singer: 'Singer / Vocalist',
    guitarist: 'Guitarist',
    musician: 'Musician (multi-instrument)',
    producer: 'Producer / Songwriter',
    exploring: 'Just exploring',
  }),

  // ── The second, over a field to write in ──
  inYourWay:
    'What were you trying to do the last time the app got in your way?',
  // Faint in the empty field: what such an answer looks like, in the
  // visitor's own words.
  forExample: 'For example, load my own song',

  // ── Its two buttons ──
  // The left one, while it waits: `{n}` is the seconds left, 3, 2, 1. The
  // line after it shows over the waiting button, and over the ×.
  skipIn: 'Skip ({n})',
  notYet: 'Just a moment, so this is not dismissed by accident',
  skip: 'Skip',
  // In place of `skip`, when the visitor opened it.
  closeIt: 'Close',
  submit: 'Submit',
  // Over the right button while there is nothing to send.
  answerFirst: 'Answer a question first',
  // On it, while the answer is on its way.
  sending: 'Sending...',

  // ── A short notice, when it is done ──
  thanks: 'Thank you for sharing!',
  // The window is still open, with what was written in it.
  notSent: 'Could not send right now. Your answer is still here, so try again.',
  // The visitor had closed it while the answer was on its way, so the answer
  // is lost. It names the button and where it is: the page `settings`
  // (src/lib/tab-names.messages.ts) and, there, the part about the account.
  notSentClosed:
    "Your answer didn't send, and the survey has closed. Send it again from Share feedback in Settings → Account.",
} as const

/** The survey's English, for the other languages. */
export type UserSurveyMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 360 px,
 * where a row of the window has 264 px.
 *
 *   whoAmI,        one row, Inter 600 at 12.2 px (6.3 px a character) and 400
 *   pickAny        at 11.2 px (5.7)
 *   role           one line of 175 px in a button at 320 px, Inter 400 at
 *                  12.2 px (6.2)
 *   forExample     the same letters, in the two lines of 200 px that the empty
 *                  field is high at 320 px
 *   skipIn, skip,  one row, 400 at 12.2 px (6.1) and 600 at 13.1 px (7), with
 *   closeIt,       170 px for the two. In `skipIn` the seconds are one figure,
 *   submit,        and not the three characters of `{n}`
 *   sending
 *
 * At 320 px the two rows take a second line when both of their texts are this
 * long. The title and the line under it wrap between the two corners.
 */
const BUDGETS = {
  whoAmI: 20,
  pickAny: 20,
  role: 28,
  forExample: 60,
  skipIn: 14,
  skip: 12,
  closeIt: 12,
  submit: 13,
  sending: 13,
} as const

export const USER_SURVEY = /* @__PURE__ */ defineCopy(
  'i18n:user-survey',
  EN,
  {},
  { budgets: BUDGETS },
)
