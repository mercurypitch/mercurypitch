// ============================================================
// Server answers, the messages: why the account's call was refused
// ============================================================
//
// TRANSLATOR NOTE. A singer signs in, asks for the confirm email again or
// deletes the account, and the server says no. Each line here is one of its
// reasons. It stands under the field or over the button that was pressed,
// or in a note at the top of the screen.
//
//   sign in          open the account on this device (glossary: iniciar
//                    sesión)
//   a code           six digits, sent by email, or shown by an authenticator
//                    app
//   two-factor       two-step sign-in: that app's code, asked for after the
//                    password or the emailed code
//   CAPTCHA          the check that a person is there, by its usual name
//   testing account  one made for a tester, for a set time
//
// The English is the server's own, short and in places plain computer talk.
// Say what it means to the singer, in the voice of the sentences around it:
// "Unauthorized" is a session on this device that is over, "User not found"
// an account that is gone, "is not configured" and "in this environment"
// something that is not to be had just now.
//
// The keys are the server's codes (workers/db-worker/src/answer-codes.ts),
// which is why they are not written as other keys are. A test holds each
// line to the sentence it stands in for. Two of the server's hold a long
// dash, which no message may, and are two sentences here.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Too often ──
  // {n} is a wait in seconds: a few, some hundreds, for a new device up to
  // a day's worth.
  too_many_requests: plural({
    other: 'Too many requests. Retry after {n} seconds.',
  }),
  // The same for the code of an authenticator app, up to 900.
  too_many_attempts: plural({
    other: 'Too many attempts. Try again in {n} seconds.',
  }),

  // ── Signing in ──
  credentials_invalid: 'Invalid email or password',
  // What was typed is no email address.
  email_invalid: 'Valid email required',
  // An address at a domain Mercury Pitch keeps for its own testers.
  email_reserved: 'Email address is reserved',
  // The code from the email.
  email_code_invalid: 'That code is not valid or has expired',
  captcha_failed: 'CAPTCHA verification failed. Please try again.',
  two_factor_unavailable:
    'Two-factor authentication is unavailable in this environment',
  // The time to type the second code ran out.
  two_factor_expired: 'That sign-in expired. Enter your password again.',
  // "the app" is the authenticator app.
  two_factor_code_invalid:
    'That code did not match. Check the app and try again.',
  account_suspended: 'This account is suspended.',
  // The testing account's time is up, or it was taken back.
  test_account_inactive: select({
    expired: 'Testing account expired',
    revoked: 'Testing account revoked',
  }),

  // ── The account signed in ──
  signed_out: 'Unauthorized',
  account_missing: 'User not found',
  email_missing: 'No email on this account',
  email_unavailable: 'Email sending is not configured',

  // ── Deleting it ──
  // A credit pack was given back: what was paid is on its way, or the email
  // that says so is.
  deletion_held_for_refund:
    'Your refund for a cancelled credit pack is still in progress. You can delete your account once it has gone through.',
  deletion_held_for_mail:
    "The confirmation email for your cancelled credit pack hasn't gone out yet. You can delete your account once it has.",
  deletion_unavailable: 'Account deletion temporarily unavailable',
} as const

export type ServerAnswersMessages = typeof EN

/**
 * The longest text its slots hold, measured in a store-contents build in
 * each slot's own font: its width over the wider of an English and a Spanish
 * sample's average advance, less what a broken line leaves empty. Every slot
 * wraps, so a budget is a number of lines at 390 px:
 *
 *   under a field   the sign-in sheet's 350 px, Inter 500 at 14 px (6.97 px a
 *                   character); the reset page's 308 px, Inter 400 at 12 px
 *                   (5.93)
 *   on Settings     342 px of Inter 400 at 13 px (6.42)
 *   in a note       304 px of Inter 600 at 14 px (7.03)
 *
 * 72 characters are two lines in each, on a phone of 320 px as well but for
 * the note, and 120 are three lines on the page that deletes an account.
 */
const BUDGETS = {
  too_many_requests: 72,
  too_many_attempts: 72,
  credentials_invalid: 72,
  email_invalid: 72,
  email_reserved: 72,
  email_code_invalid: 72,
  captcha_failed: 72,
  two_factor_unavailable: 72,
  two_factor_expired: 72,
  two_factor_code_invalid: 72,
  account_suspended: 72,
  test_account_inactive: 72,
  signed_out: 72,
  account_missing: 72,
  email_missing: 72,
  email_unavailable: 72,
  deletion_held_for_refund: 120,
  deletion_held_for_mail: 120,
  deletion_unavailable: 72,
} as const

export const SERVER_ANSWERS = /* @__PURE__ */ defineCopy(
  'i18n:server-answers',
  EN,
  {
    es: () => import('./server-answers.messages.es'),
    de: () => import('./server-answers.messages.de'),
    fr: () => import('./server-answers.messages.fr'),
    it: () => import('./server-answers.messages.it'),
    hr: () => import('./server-answers.messages.hr'),
  },
  { budgets: BUDGETS },
)
