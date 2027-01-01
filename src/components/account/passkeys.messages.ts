// ============================================================
// Passkeys in the website's Settings, the messages
// ============================================================
//
// TRANSLATOR NOTE. Settings, Account, on the website: the passkeys a singer
// can sign in with, one on each line with when it was last used, a button that
// makes one more, and a button that removes one.
//
//   a passkey      signing in with a face, a finger or the screen's lock. Use
//                  the word Google and Apple use in your language, as in
//                  webauthn.messages.ts
//   synced         kept by Google, Apple or a password manager, so it is on
//                  the singer's other devices too
//   an authenticator app   an app on the singer's phone that shows six digits,
//                  new ones every half minute (two-factor.messages.ts)
//
// `{name}` is the name our server gave a passkey, by the device it was made
// on, "Passkey on iPhone". It comes in English and stays as it is.
//
// What the browser's own window for passkeys came back with is said by
// webauthn.messages.ts, "Your password" is `password` in
// two-factor.messages.ts, and the button that leaves a step is `cancel`
// (confirm-dialog.messages.ts).

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // The label over all of it, small, in capitals.
  title: 'Passkeys',

  // ── One passkey ──
  // Under its name, small: when it was last used, a dot, and where it is.
  // "used 3 days ago · synced".
  never: 'never used',
  today: 'used today',
  yesterday: 'used yesterday',
  daysAgo: plural({ other: 'used {n} days ago' }),
  // From 30 days to 44, then in whole months.
  aMonthAgo: 'used a month ago',
  monthsAgo: plural({ other: 'used {n} months ago' }),
  // When cannot be told.
  recently: 'used recently',
  synced: 'synced',
  // The other kind is gone when the device is.
  thisDeviceOnly: 'this device only',
  // The name of the button on its line, for a screen reader.
  remove: 'Remove {name}',

  // ── Making one ──
  // The button, then the button while the browser's own window is open.
  add: 'Add a passkey',
  waiting: 'Waiting for your device…',
  // A note in the corner of the page, once it is made.
  added: 'Passkey added.',

  // ── Showing whose account it is ──
  // For a singer who signed in a while ago, before one is made or removed:
  // the line in red, over a field for their password or for a code.
  confirm: select({
    add: 'Confirm it is you before adding a passkey',
    remove: 'Confirm it is you before removing a passkey',
  }),
  // The field's name to a screen reader, where it takes a code. The phone
  // app's sign-in has the same (`twofaLabel`, its sign-in.messages.ts).
  code: 'Code from your authenticator app',
  // For one who has neither to show: the line in red, and what to do.
  signInAgain: select({
    add: 'Sign in again before adding a passkey',
    remove: 'Sign in again before removing a passkey',
  }),
  signOutAndIn: select({
    add: 'Sign out and back in, then add a passkey within ten minutes.',
    remove:
      'Sign out and back in, then remove this passkey within ten minutes.',
  }),

  // ── Removing one ──
  // The button under that field, and while it is being removed. On a phone it
  // has room for the longest name and 16 characters more, then it takes a
  // second line.
  confirmRemove: 'Confirm remove {name}',
  removing: 'Removing…',
  // A note in the corner of the page, once it is.
  removed: 'Removed {name}.',

  // The line in red when no better reason is known: the list did not come,
  // or a passkey was not removed.
  notLoaded: 'Could not load passkeys',
  notRemoved: 'Could not remove it',

  // At the foot, one after the other. To phish is to get somebody's password
  // out of them with a site made to look like ours; a breach is a theft of
  // what a site keeps.
  how: 'Sign in with your fingerprint, face or device PIN. No password and no code.',
  safe: 'A passkey never leaves your device, so it cannot be phished or read from a breach.',
} as const

export type PasskeysMessages = typeof EN

export const PASSKEYS = /* @__PURE__ */ defineCopy('i18n:passkeys', EN)
