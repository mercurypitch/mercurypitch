// ============================================================
// Signing in with a phone, the messages: a code on this screen
// ============================================================
//
// TRANSLATOR NOTE. One of the things the sign-in window shows
// (auth-modal.messages.ts), made for a TV, where typing an address with a
// remote is a chore. This screen shows a code, as a picture to scan and as
// eight letters and digits to type. The visitor scans it with a phone that is
// signed in, or opens the website there and types it, and says yes on the
// phone (device-link.messages.ts). This screen waits, and is then signed in.
//
//   this device    the TV or computer with the code on it, never the phone
//
// `{address}` in `scan` is the website's own address, in bold, as in
// "mercurypitch.com". `{time}` in `expires` is minutes and seconds, "4:05",
// and counts down. The word over the letters and digits is the window's
// `code`.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // While the code is on its way.
  starting: 'Getting a code…',
  // No code came, and the button under it.
  unreachable:
    "Could not reach MercuryPitch. Check this device's connection and try again.",
  tryAgain: 'Try again',
  // The code lasted five minutes and nobody used it, and the button under it.
  expired: 'That code has expired.',
  newCode: 'Show a new code',
  // Over the picture, which is what "this" is.
  scan: 'Scan this with your phone, or open {address} on it and enter the code.',
  // The picture itself, to a screen reader.
  qrName: 'Scan to sign this device in',
  // Under the code.
  expires: 'Expires in {time}',
  waiting: 'Waiting for you to confirm on your phone…',
  // "There" is the phone.
  note: 'You will be asked to confirm there. Nobody can sign in here just by reading this code.',
} as const

export type PhoneSignInMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in the web build
 * at 390 by 844, where the window's form is 344 px wide. A button has 306 px
 * of Inter 700 at 14 px (7.09 px a character), and the line under the code
 * 344 px of Inter 400 at 12 px (5.9). The rest wraps.
 */
const BUDGETS = {
  tryAgain: 43,
  newCode: 43,
  expires: 58,
} as const

export const PHONE_SIGN_IN = /* @__PURE__ */ defineCopy(
  'i18n:phone-sign-in',
  EN,
  {
    es: () => import('./phone-sign-in.messages.es'),
    de: () => import('./phone-sign-in.messages.de'),
    fr: () => import('./phone-sign-in.messages.fr'),
    it: () => import('./phone-sign-in.messages.it'),
    hr: () => import('./phone-sign-in.messages.hr'),
  },
  { budgets: BUDGETS },
)
