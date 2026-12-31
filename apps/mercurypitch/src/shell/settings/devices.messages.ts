// ============================================================
// The Devices screen, the messages: where this account is signed in
// ============================================================
//
// TRANSLATOR NOTE. Devices lists every device signed in to the singer's
// account, the one in hand first, and signs any other one out. A device is
// named by its browser and its system ("Chrome on Mac", "Safari on iPhone"),
// or by the one the server knows ("iPhone"): both are names and stay as they
// are.
//
// The first row is named for the device in hand, one name for each: a
// phone, an iPad or a tablet. Under every other row, `lastUsed` takes one
// of the phrases that follow it, from `today` to `recently`, in its
// {when}: write them to fit there. Beside the button the line is narrow, so
// a phrase holds together with no-break spaces, and the line breaks before
// it. Up to 90 px, that is: a row gives its name no less, and a longer
// phrase would break inside a word.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // The group's title, over the list.
  signedInOn: 'Signed in on',
  // The first row: the device in hand.
  thisDevice: select({
    phone: 'This phone',
    iPad: 'This iPad',
    tablet: 'This tablet',
  }),
  // Every other row, and {device} in the two lines that have one.
  deviceName: '{browser} on {system}',
  // The same, of a device that told neither its browser nor its system.
  unknownDevice: 'Unknown device',
  // Under the first row. {device} is one of the names above.
  inUseNow: '{device}, in use now',
  // Under every other row. {when} is one of the phrases below.
  lastUsed: 'Last used {when}',
  today: 'today',
  yesterday: 'yesterday',
  daysAgo: plural({ other: '{n}\u00a0days\u00a0ago' }),
  // From 30 days to 44.
  aMonthAgo: 'a\u00a0month\u00a0ago',
  // From 45 days on, in whole months.
  monthsAgo: plural({ other: '{n}\u00a0months\u00a0ago' }),
  // The server's time for it could not be read.
  recently: 'recently',
  signOut: 'Sign out',
  signingOut: 'Signing out…',
  // The notice once another device is signed out. {device} is its name.
  signedOut: 'Signed out {device}.',
  // The list could not be read: two sentences, the first in bold.
  failedLead: 'Could not load your devices.',
  failedRest: 'Check the connection and try again.',
  tryAgain: 'Try again',
} as const

export type DevicesMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build with the screen's group, row and buttons drawn from
 * their own classes in a Settings screen: a slot's width over the wider of
 * an English and a Spanish sample's average advance in its font.
 *
 *   the group title  322 px of Inter 500 at 11 px in capitals, 0.04 em
 *                    apart (7.15 px a character)
 *   Sign out         Inter 600 at 15 px (7.53): half the row, 320 px of
 *                    content, less the button's padding, 128 px
 *   Try again        the screen's button, 350 px less its padding, 306 px
 *                    of Inter 600 at 17 px (8.54)
 */
const BUDGETS = {
  signedInOn: 45,
  signOut: 16,
  signingOut: 16,
  tryAgain: 35,
} as const

export const DEVICES = /* @__PURE__ */ defineCopy(
  'i18n:devices',
  EN,
  {
    es: () => import('./devices.messages.es'),
    de: () => import('./devices.messages.de'),
    fr: () => import('./devices.messages.fr'),
    it: () => import('./devices.messages.it'),
    hr: () => import('./devices.messages.hr'),
  },
  { budgets: BUDGETS },
)
