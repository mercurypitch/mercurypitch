// ============================================================
// The sign-in window, the messages
// ============================================================
//
// TRANSLATOR NOTE. The website's window for signing in and for making an
// account. It opens over the page the visitor is on, from "Sign in" at the
// top or from anything that needs an account, and shows one of these at a
// time:
//
//   signing in      Google, a phone, or an email address and a password,
//                   with three links under the password for somebody who
//                   cannot or would rather not type one
//   signing up      the same with a name, the password's rules and two boxes
//                   for emails
//   a new password  the address to send a link to. Its words are those of
//                   the page the link opens (reset-password.messages.ts)
//   a code          the address to send six digits to, then the box for them
//   a second step   the box for a code from the visitor's authenticator app,
//                   where the account asks for one after the password
//   the phone       a code to scan (phone-sign-in.messages.ts)
//   confirming      the visitor opened the link in "Confirm your email" in
//                   a browser that is not signed in. The window asks for
//                   the password once, or sends a code
//
//   a passkey       signing in with a face, a finger or the screen's lock.
//                   Use the word Google and Apple use in your language
//   recovery codes  a list the visitor saved when the second step was turned
//                   on. Each works once, in the app's place
//
// MercuryPitch is the website's name, written as its logo has it. Google
// asks for its own words on its button, so `google` is what Google writes
// there in your language.
//
// `{email}` in `codeSent` is the address the visitor typed, in bold. The
// other slots hold a link or a word in a lighter color, each a message of
// its own right under the sentence. The email with the code is not the
// window's and stays in English.
//
// The title, the buttons, the links and what stands in the fields have room
// for so much (the budgets below); the rest wraps.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // The window's title, by what it shows. Its other two are the reset
  // page's.
  title: select({
    login: 'Sign in',
    register: 'Create your account',
    phone: 'Sign in with your phone',
    twofa: 'Enter your code',
    'email-code': 'Sign in with a code',
    confirm: 'Confirm your email',
  }),
  // The name of the title's × button, for a screen reader.
  close: 'Close',

  // ── Signing in and signing up ──
  // Under the title of both.
  lead: 'Keep your progress and credits on every device.',
  // Google's button, and the same while Google's page is on its way.
  google: 'Continue with Google',
  openingGoogle: 'Opening Google…',
  // The button beside it: its one word, and its whole name for a screen
  // reader and as a tip.
  phone: 'Phone',
  phoneName: 'Sign in with your phone',
  // On the thin line between the buttons and the fields, in capitals.
  orEmail: 'or use email',
  // The first field of signing up: its label, with {optional} in a lighter
  // color, and what the empty field says.
  displayName: 'Display name {optional}',
  optional: '(optional)',
  nameHint: 'How you appear on leaderboards',
  password: 'Password',
  // The three links under the password, on one line where they fit it. The
  // first is also the button that sends the code.
  emailCode: 'Email me a code',
  passkey: 'Use a passkey',
  forgot: 'Forgot password?',
  // One row, and its two boxes to tick: first its start, then the words
  // beside each box, which go on from it. The first brings an email a week at
  // most about what the visitor has practiced, the second news of the app.
  // Whoever ticks one agrees to the emails, so the row says that they come by
  // email. Both stop again in the settings, or with a link in each email.
  mailMe: 'Mail me:',
  practiceWeek: 'my practice week',
  updates: 'product updates',
  // The large button: what it does, and what it is busy with. `checking` is
  // a check that the visitor is a person, and later a check of the code.
  create: 'Create account',
  creating: 'Creating account…',
  signingIn: 'Signing in…',
  checking: 'Checking…',
  // In the corner of the page, once the new account is there and the window is
  // gone.
  created: 'Account created. Your progress is now synced.',
  // Under the button, the way to the other form.
  newHere: 'New to MercuryPitch? {create}',
  createOne: 'Create an account',
  haveOne: 'Already have an account? {signIn}',
  // The same under the forms that send a link and a code.
  remembered: 'Remembered it? {back}',
  ratherPassword: 'Rather use your password? {back}',
  // Fills {back} above, and is a link or a button of its own where a link
  // or a code was sent.
  backToSignIn: 'Back to sign in',

  // ── A code by email ──
  codeLead:
    "Enter your account email and we'll send you a six-digit code. No password needed.",
  codeSent:
    'If an account exists for {email}, a six-digit code is on its way. It expires in 10 minutes.',
  // The field for the six digits, from the email or from the app. It stands
  // over the code for a phone too, in capitals.
  code: 'Code',
  // Once a code was asked for twice.
  stillNothing:
    'Still nothing? Check the address and your spam folder, or try again in an hour.',

  // ── Confirming the address ──
  // Why it asks, over the address and the password.
  confirmLead:
    'Enter your password once, so we know this account and this inbox belong to the same person.',
  // Over the address alone, once the visitor picks the code: what using it
  // does. The second is for an account that never had a password.
  confirmByCode:
    "We'll email you a six-digit code. Using it confirms the address, removes the current password and signs out your other devices.",
  confirmByCodeOnly:
    "We'll email you a six-digit code. Using it confirms the address and signs out your other devices.",
  // The large button, and the same while it is at it.
  confirm: 'Confirm email',
  confirming: 'Confirming…',

  // ── The second step ──
  twofaLead:
    'Open your authenticator app and enter the six-digit code. No app to hand? One of your recovery codes works here too.',
  // Back to the form, to sign in from the beginning.
  startOver: 'Start over',

  // ── The phone ──
  // The link under the code to scan.
  useEmail: 'Use email and password instead',

  // A note in the corner of the page once the window has closed.
  signedIn: 'Signed in',
} as const

export type AuthModalMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build: the
 * slot's width over the wider of an English and a Spanish sample's average
 * character, in the slot's font (Inter). At 390 by 844 the window's form is
 * 344 px wide:
 *
 *   google, openingGoogle, phone
 *                 two buttons on one row: 236 px of 600 at 13.5 px (6.78 px
 *                 a character) for the two, 34 characters
 *   orEmail       276 px of 400 at 11 px in capitals (7.2), with a bit of
 *                 the line left on either side
 *   emailCode, passkey, forgot
 *                 three links, 600 at 12.5 px (6.28): any two fit one line
 *                 of 328 px, and all three do up to 50 characters.
 *                 `emailCode` is also a button of the strip over Home, which
 *                 has 25 (returning-sign-in.messages.ts)
 *   create, creating, signingIn, checking, backToSignIn, confirm, confirming
 *                 the large button: 314 px of 700 at 14 px (7.09)
 *
 * The title has the least room at a desk, in the skin of Guitar Night and
 * Drum Night: 312 px of a serif 600 at 22.4 px (10.1), beside the × button.
 *
 * What cannot wrap is measured on a phone of 320 px, where the form is 300:
 *
 *   displayName, optional, password, code
 *                 a field's label: 275 px of 400 at 15 px (7.41), and 239
 *                 beside the button that shows the password. The first two
 *                 are one label of 37 characters
 *   nameHint      in the empty field: 274 px of 400 at 16 px (7.9)
 *   createOne, startOver, useEmail
 *                 a link: 296 px of 600 at 12.5 px
 */
const BUDGETS = {
  title: 30,
  google: 24,
  openingGoogle: 24,
  phone: 10,
  orEmail: 38,
  displayName: 34,
  optional: 13,
  nameHint: 34,
  password: 32,
  emailCode: 25,
  passkey: 26,
  forgot: 26,
  create: 44,
  creating: 44,
  signingIn: 44,
  checking: 44,
  confirm: 44,
  confirming: 44,
  createOne: 47,
  backToSignIn: 44,
  code: 37,
  startOver: 47,
  useEmail: 47,
} as const

export const AUTH_MODAL = /* @__PURE__ */ defineCopy(
  'i18n:auth-modal',
  EN,
  {
    es: () => import('./auth-modal.messages.es'),
    de: () => import('./auth-modal.messages.de'),
    fr: () => import('./auth-modal.messages.fr'),
    it: () => import('./auth-modal.messages.it'),
    hr: () => import('./auth-modal.messages.hr'),
  },
  { budgets: BUDGETS },
)
