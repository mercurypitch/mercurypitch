// ============================================================
// The account in the website's header, the messages
// ============================================================
//
// TRANSLATOR NOTE. At the right end of the website's header stands a small
// pill. Signed out it says "Sign in" (reset-password.messages.ts). Signed in
// it has the singer's name, which opens the account in Settings, and a small
// door that signs out, after a question. Beside it, while a gift is on offer
// and not claimed yet, a second pill leads to it.
//
// On a phone the pills are pictures alone, and the words are what a screen
// reader says.
//
//   to claim       to take the gift the website offers
//   a song         splitting one song into voice and band. It is what one
//   separation     credit buys, so the gift is counted in them

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // The empty pill while the page finds out who is there, to a screen reader.
  checking: 'Checking sign-in status',
  // The gift's pill, and its tip. {n} is how many songs the gift holds: "up
  // to", because a long song takes more than one. One song is said without
  // it, for "up to 1" reads as a slip.
  promo: 'Promo',
  claim: plural({
    one: 'Claim {n} free song separation',
    other: 'Claim up to {n} free song separations',
  }),
  // In the name's place, for an account that has none.
  account: 'Account',
  // The tip over the name.
  settings: 'Account settings',
  // The door's name and tip, and the answer that signs out.
  signOut: 'Sign out',
  // The question: its title and its text.
  question: 'Sign out?',
  questionText:
    "Your practice stays on this device. While signed out you keep practicing with the device's own history; sign in again any time to see your account's history and sync.",
  // A note in the corner of the page, once it is done.
  signedOut: 'Signed out',
} as const

export type HeaderAccountMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build. The
 * pills have words from 769 px up:
 *
 *   account       120 px of Inter 600 at 11.52 px (5.78 px a character), as
 *                 any name there, which is cut beyond that. "Sign in" has as
 *                 much
 *   promo         74 px of Inter 700 at 11.52 px (5.83) beside the longest
 *                 name, before a window of 1280 px has to scroll its tabs
 *   question      330 px of Inter 700 at 16 px (8.1)
 *   signOut       168 px of Inter 500 at 13.6 px (6.77), after the door and
 *                 beside `cancel` (confirm-dialog.messages.ts)
 */
const BUDGETS = {
  promo: 12,
  account: 20,
  signOut: 24,
  question: 40,
} as const

export const HEADER_ACCOUNT = /* @__PURE__ */ defineCopy(
  'i18n:header-account',
  EN,
  {
    es: () => import('./header-account.messages.es'),
    de: () => import('./header-account.messages.de'),
    fr: () => import('./header-account.messages.fr'),
    it: () => import('./header-account.messages.it'),
    hr: () => import('./header-account.messages.hr'),
  },
  { budgets: BUDGETS },
)
