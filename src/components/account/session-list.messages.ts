// ============================================================
// The devices in the website's Settings, the messages: where an account is
// signed in
// ============================================================
//
// TRANSLATOR NOTE. Settings, Account, on the website: every browser and phone
// this account is signed in on, each with when it was last used, and a button
// that signs it out from here. The phone app has the same list as a screen of
// its own, and says the same (its devices.messages.ts). Write them as they
// stand there: `title` is its `signedInOn`, `signingOut` and `signedOut` have
// the same names, and the times are its `lastUsed` with a phrase in it.
//
// `{device}` is a name our server gives a browser or a phone, "Chrome on Mac"
// or "iPhone", and stays as it is.
//
// The button is `signOut` (header-account.messages.ts), and the line for a
// device that could not be signed out is `deviceNotSignedOut`
// (src/lib/account-errors.messages.ts).

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // The label over the list, small, in capitals: the devices stand under it.
  title: 'Signed in on',
  // The mark beside the name of the device in hand, small, in capitals.
  thisDevice: 'This device',

  // ── Under each name ──
  today: 'Last used today',
  yesterday: 'Last used yesterday',
  daysAgo: plural({ other: 'Last used {n} days ago' }),
  // From 30 days to 44, then in whole months.
  aMonthAgo: 'Last used a month ago',
  monthsAgo: plural({ other: 'Last used {n} months ago' }),
  // When cannot be told.
  recently: 'Last used recently',

  // The button while its device is being signed out, and the note in the
  // corner of the page once it is.
  signingOut: 'Signing out…',
  signedOut: 'Signed out {device}.',

  // In red, over an empty list: it could not be read.
  notLoaded: 'Could not load your devices',

  // MUST BE CLEAR. At the foot. "Here" is this list.
  hint: "Signing out here ends that device only. Anything you don't recognize should be signed out, and your password changed.",
} as const

export type SessionListMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 390 px
 * beside "Firefox on ChromeOS", the longest name our server gives. A longer
 * one cuts the name:
 *
 *   thisDevice   150 px of Inter 600 at 10 px, in capitals (6.39 px a
 *                character)
 *   signingOut   138 px of Inter 400 at 12 px (5.76), as `signOut`
 *                (header-account.messages.ts)
 */
const BUDGETS = {
  thisDevice: 20,
  signingOut: 20,
} as const

export const SESSION_LIST = /* @__PURE__ */ defineCopy(
  'i18n:session-list',
  EN,
  {},
  { budgets: BUDGETS },
)
