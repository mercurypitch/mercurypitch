// ============================================================
// Resetting the password, the messages: the page an emailed link opens
// ============================================================
//
// TRANSLATOR NOTE. A page over the website: with the link from a reset
// email, it checks the link, then asks for a new password; without one, it
// asks for the account's email and sends a link. The email itself is not
// the app's and stays in English.
//
//   a reset link   the link in the email that opens this page; it works
//                  once, for 2 hours
//   a session      a device or browser signed in to the account
//
// `{email}` in `sentText` is the address the singer typed, in bold.
// `emailHint` is an example address in the empty field.
//
// The page's name over it is the app's, as written, and its requirements
// for a password are another part's (PasswordRequirements.tsx).
//
// The sign-in window (auth-modal.messages.ts) asks for the same link, and
// reads its words for it here: `titleReset`, `titleInbox`, `requestText`,
// `sentText`, `sending` and `sendLink`. Its fields read `email`, `emailHint`,
// `passwordHint`, `hide`, `show` and `notValid`. Its button reads `signIn`,
// which is also the way in at the top of the website's pages and, on Home, on
// the strip for somebody who was here before.
//
// The titles, the field labels and the buttons have room for so much (the
// budgets below); the rest wraps.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The round button that closes the page, and the button after a link
  // was sent.
  backToApp: 'Back to the app',
  titleReset: 'Reset your password',
  titleChoose: 'Choose a new password',
  titleDone: 'Password updated',
  titleInbox: 'Check your inbox',
  checking: 'Checking your reset link…',
  invalid:
    'This reset link is invalid or has expired. Links last 2 hours and can be used once.',
  requestNew: 'Request a new link',
  almost: 'Almost there. Pick a new password for your account.',
  newPassword: 'New password',
  // In the empty field: the first of a password's three rules. All three
  // stand right under it (password-rules.messages.ts).
  passwordHint: 'At least 8 characters',
  // The button that shows or hides what was typed.
  hide: 'Hide password',
  show: 'Show password',
  confirmLabel: 'Confirm new password',
  confirmHint: 'Repeat the new password',
  notValid: "Password doesn't meet the requirements yet.",
  noMatch: 'Passwords do not match',
  // The button while the new password is saved, and before.
  saving: 'Saving…',
  setPassword: 'Set new password',
  doneText:
    'For safety, every signed-in session was signed out. Sign in with your new password to pick up where you left off.',
  signIn: 'Sign in',
  requestText:
    "Enter your account email and we'll send you a link to choose a new password.",
  email: 'Email',
  emailHint: 'you@example.com',
  sending: 'Sending…',
  sendLink: 'Send reset link',
  sentText:
    'If an account exists for {email}, a reset link is on its way. The link expires in 2 hours.',
} as const

export type ResetPasswordMessages = typeof EN

/**
 * The longest text each slot holds at 390 px, measured in the web build at
 * 390 by 844 from the classes the page draws. A title is 308 px of Inter
 * 700 at 20 px (10.13 px a character), a field's label 308 px of Inter 600
 * at 11 px in capitals (7.12), and a button 278 px of Inter 700 at 14 px
 * (7.09). What the empty password field says has 255 px of Inter 400 at
 * 14 px (6.82), beside the button that shows the password. It cannot wrap,
 * so its budget is a phone's of 320 px, where it has 185.
 *
 * Two have less room elsewhere, and that is their budget. `email` is a label
 * in the sign-in window, which cannot wrap either: 275 px of Inter 400 at
 * 15 px (7.41) on a phone of 320 px. `signIn` stands in the website's header
 * with the room an account's name has there: 120 px of Inter 600 at 11.52 px
 * (5.78).
 */
const BUDGETS = {
  backToApp: 39,
  titleReset: 30,
  titleChoose: 30,
  titleDone: 30,
  titleInbox: 30,
  requestNew: 39,
  newPassword: 43,
  passwordHint: 27,
  confirmLabel: 43,
  saving: 39,
  setPassword: 39,
  signIn: 20,
  email: 37,
  sending: 39,
  sendLink: 39,
} as const

export const RESET_PASSWORD = /* @__PURE__ */ defineCopy(
  'i18n:reset-password',
  EN,
  {
    es: () => import('./reset-password.messages.es'),
    de: () => import('./reset-password.messages.de'),
    fr: () => import('./reset-password.messages.fr'),
    it: () => import('./reset-password.messages.it'),
    hr: () => import('./reset-password.messages.hr'),
  },
  { budgets: BUDGETS },
)
