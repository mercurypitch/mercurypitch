// ============================================================
// Account errors, the messages: what a failed call says for itself
// ============================================================
//
// TRANSLATOR NOTE. What the app says when something about the account did
// not go through and it has no reason from the server to give
// (server-answers.messages.ts has those). A line stands under the field or
// over the button that was pressed. `unreachable`, `suspended`,
// `sessionEnded`, `resendFailed` and `deviceNotSignedOut` are notes at the
// top of the screen, gone after a few seconds.
//
//   {status}       the server's answer as its number, "502". A singer who
//                  writes to us can name it, so it stays, in brackets
//   a code         six digits, sent by email, or shown by an authenticator
//                  app
//   confirm email  the one that asks a singer to confirm the address;
//                  "Resend" is its button
//   reset email    the one with the link to choose a new password
//   product        news of the app by email, which a singer turns on or off
//   updates        with a switch
//   practice       emails about what a singer has practiced, with a switch of
//   mails          their own (practice-mails.messages.ts)
//
// "Mercury Pitch" is the app's name and stays as it is.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── Our servers did not answer ──
  noAnswer:
    "Couldn't reach Mercury Pitch's servers. Check your connection and try again.",
  // Once, when the first call of the day finds them out of reach. The streak
  // is the days in a row with practice.
  unreachable:
    "Can't reach Mercury Pitch's servers from this network. Recordings still save on this device, but your streak won't update.",

  // ── The session on this device ──
  suspended:
    'This account is suspended. Contact support if you believe this is a mistake.',
  sessionEnded:
    'Your session has expired. Sign in again to see everything kept in your account.',
  notSignedIn: 'Not signed in',

  // ── Signing in ──
  signInFailed: 'Sign-in failed ({status})',
  codeNotSent: 'Could not send a code',
  // The code from the email, then the one from the authenticator app.
  codeNotValid: 'That code is not valid',
  codeNotMatched: 'That code did not match',

  // ── The address and the password ──
  resendFailed: 'Resend failed ({status})',
  resetNotSent: 'Could not send the reset email ({status})',
  resetFailed: 'Could not reset the password ({status})',

  // ── The account's settings ──
  nameNotAllowed: "That name uses a word we don't allow. Try another.",
  deviceNotSignedOut: 'Could not sign that device out',
  newsNotOn: 'Could not turn product updates on',
  newsNotOff: 'Could not turn product updates off',
  practiceMailsNotOn: 'Could not turn practice mails on',
  practiceMailsNotOff: 'Could not turn practice mails off',
  deleteFailed: 'Could not delete account ({status})',
} as const

export type AccountErrorsMessages = typeof EN

/**
 * The longest text its slots hold, measured as server-answers.messages.ts
 * says, in the same slots: 72 characters are two lines in each. `noAnswer`
 * is two lines under a field at 80, on a phone of 320 px as well. The notes
 * that stand only at the top of the screen, 304 px of Inter 600 at 14 px, are
 * two lines at 84 and three at 126.
 */
const BUDGETS = {
  noAnswer: 80,
  unreachable: 126,
  suspended: 84,
  sessionEnded: 84,
  notSignedIn: 72,
  signInFailed: 72,
  codeNotSent: 72,
  codeNotValid: 72,
  codeNotMatched: 72,
  resendFailed: 72,
  resetNotSent: 72,
  resetFailed: 72,
  nameNotAllowed: 72,
  deviceNotSignedOut: 72,
  newsNotOn: 72,
  newsNotOff: 72,
  practiceMailsNotOn: 72,
  practiceMailsNotOff: 72,
  deleteFailed: 72,
} as const

export const ACCOUNT_ERRORS = /* @__PURE__ */ defineCopy(
  'i18n:account-errors',
  EN,
  {
    es: () => import('./account-errors.messages.es'),
    de: () => import('./account-errors.messages.de'),
    fr: () => import('./account-errors.messages.fr'),
    it: () => import('./account-errors.messages.it'),
    hr: () => import('./account-errors.messages.hr'),
  },
  { budgets: BUDGETS },
)
