// ============================================================
// The strip over Home, the messages: a way back into the account
// ============================================================
//
// TRANSLATOR NOTE. A thin strip at the top of the website's Home, for a
// visitor who has signed in on this device before and is not signed in now.
// It offers the way in that worked last time, on a button, and a quiet way to
// any other. It is an offer to somebody who did not ask, so it never says
// that they must.
//
// The button says `passkey` here, or the sign-in window's words for the other
// ways in: "Continue with Google", "Email me a code"
// (auth-modal.messages.ts) and "Sign in" (reset-password.messages.ts).
//
//   a passkey      signing in with a face, a finger or the screen's lock, as
//                  in the sign-in window

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  title: 'Welcome back',
  line: 'Your progress and credits are on your account.',
  // The button, for a visitor who last used a passkey, and any button of the
  // strip while it is at it.
  passkey: 'Sign in with your passkey',
  busy: 'Just a moment…',
  // The link beside the button: some other way to sign in.
  other: 'Another way',
} as const

export type ReturningSignInMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in the web build
 * at 390 by 844: the title has a line of 332 px of Inter 600 at 13 px (6.53 px
 * a character). The button and the link beside it share 222 px of Inter 400 at
 * 12 px (5.93), 37 characters. A text of wide letters takes a second line on
 * the button, which grows with it.
 */
const BUDGETS = {
  title: 50,
  passkey: 25,
  busy: 25,
  other: 12,
} as const

export const RETURNING_SIGN_IN = /* @__PURE__ */ defineCopy(
  'i18n:returning-sign-in',
  EN,
  {
    es: () => import('./returning-sign-in.messages.es'),
    de: () => import('./returning-sign-in.messages.de'),
    fr: () => import('./returning-sign-in.messages.fr'),
    it: () => import('./returning-sign-in.messages.it'),
    hr: () => import('./returning-sign-in.messages.hr'),
  },
  { budgets: BUDGETS },
)
