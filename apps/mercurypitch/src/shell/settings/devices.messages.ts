// ============================================================
// The Devices screen, the messages: where this account is signed in
// ============================================================
//
// TRANSLATOR NOTE. Devices lists every device signed in to the singer's
// account, the one in hand first, and signs any other one out. A device's
// name ("Chrome on Mac", "Safari on iPhone") is the server's, in English,
// and stays as it is.
//
// The first row is named for the device in hand, one name for each: a
// phone, an iPad or a tablet. Under every other row, `lastUsed` takes one
// of the phrases that follow it, from `today` to `recently`, in its
// {when}: write them to fit there.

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
  // Under it. {device} is the server's name for it.
  inUseNow: '{device}, in use now',
  // Under every other row. {when} is one of the phrases below.
  lastUsed: 'Last used {when}',
  today: 'today',
  yesterday: 'yesterday',
  daysAgo: plural({ other: '{n} days ago' }),
  // From 30 days to 44.
  aMonthAgo: 'a month ago',
  // From 45 days on, in whole months.
  monthsAgo: plural({ other: '{n} months ago' }),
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

export const DEVICES = /* @__PURE__ */ defineCopy('i18n:devices', EN)
