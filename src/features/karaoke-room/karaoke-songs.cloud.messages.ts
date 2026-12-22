// ============================================================
// The month's songs, the messages: how many are left, what one costs, and
// how the subscription stands
// ============================================================
//
// TRANSLATOR NOTE. Mercury Pitch Cloud, the app's one subscription, gives a
// number of songs every month: recordings the singer brings, which our
// servers split into their voice and their music, to sing over in the
// Karaoke room. These are the lines that count them, in the Karaoke room, on
// the sheet that offers the subscription (cloud-offer.cloud.messages.ts) and
// in Settings. A line marked MONEY promises what its note says, no more and
// no less, and the owner reads its translation before it ships.
//
//   Mercury Pitch Cloud  the subscription's name, kept in every language
//   song        counted as a song, never as credits
//   Files       the device's own Files app, as Apple names it in the
//               language
//   renew       the store charges the next month, and the next songs come
//
// `{n}` is the count a line turns on, and `{total}` the songs a month
// brings, 20 today. `{day}` is a day as the app writes one, day and month,
// "27 October".
//
// Read only where KARAOKE_IMPORT is on: the import (KaraokeImport.tsx), the
// room's options (KaraokeRoomStage.tsx, KaraokeStudio.tsx), the offer
// (CloudOffer.tsx) and Settings (CloudGroup.tsx) are all behind it. A build
// without Cloud carries none of these words, in any language.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // MONEY. What a month of the subscription brings, whether or not every
  // song is used: the first line of the plan on the offer, and in Settings
  // the smaller line under how the subscription stands.
  perMonth: plural({ other: '{n} songs a month' }),

  // ── On the import row, "Import a song" ──
  // A chip beside it: how many songs can still be brought in. Within the
  // month's own, "14 of 20 songs left".
  chipOfMonth: plural({ other: '{n} of {total} songs left' }),
  // With songs carried over from earlier months, or given.
  chip: plural({ one: '{n} song left', other: '{n} songs left' }),
  // MONEY. For a singer with an account and no subscription, who gets one
  // song a month free and has not used it.
  chipFree: 'Your free song this month',
  // The line under the row for a singer without the subscription, none left:
  // what it does, and that it comes with the subscription. Three sentences,
  // for the device in hand.
  importWithCloud: select({
    phone:
      'Any song from Files. Our server separates the voice from the music, and the song then lives on this phone. Part of the subscription.',
    iPad: 'Any song from Files. Our server separates the voice from the music, and the song then lives on this iPad. Part of the subscription.',
    tablet:
      'Any song from Files. Our server separates the voice from the music, and the song then lives on this tablet. Part of the subscription.',
  }),
  // The same line where a song can be brought in: what a file may be. The
  // four are the names of formats.
  importFiles: 'Songs from Files: MP3, M4A, WAV or FLAC, up to 12 minutes.',

  // ── The sheet that asks before a song is used ──
  // MONEY. What it costs of the month's songs: "Uses 1 of your 20 songs this
  // month." `{n}` is how many are about to be split.
  usesOfMonth: plural({
    other: 'Uses {n} of your {total} songs this month.',
  }),
  // The same with songs carried over, or given.
  uses: plural({ other: 'Uses {n} of your songs.' }),
  // After either, in the same paragraph: how many are left then, from 0.
  leftAfter: plural({ other: '{n} left after this.' }),
  // A song that is split waits on our server for a day, no longer, for the
  // app to be opened and fetch it. "About a day" is a promise: no more than
  // a day may be promised. One song, and several.
  collectOne: select({
    phone: 'Open Mercury Pitch within about a day to save it to this phone.',
    iPad: 'Open Mercury Pitch within about a day to save it to this iPad.',
    tablet: 'Open Mercury Pitch within about a day to save it to this tablet.',
  }),
  collectMore: select({
    phone: 'Open Mercury Pitch within about a day to save them to this phone.',
    iPad: 'Open Mercury Pitch within about a day to save them to this iPad.',
    tablet:
      'Open Mercury Pitch within about a day to save them to this tablet.',
  }),

  // ── A row that says how many are left ──
  // In the Karaoke room's options and in Settings, its name on the left and
  // its answer on the right. Within the month's own songs: "Songs this
  // month", "14 of 20 left".
  rowOfMonth: 'Songs this month',
  rowOfMonthLeft: plural({ other: '{n} of {total} left' }),
  // With songs carried over, or given, and for a singer without the
  // subscription: "Songs", "34 left".
  row: 'Songs',
  rowLeft: plural({ other: '{n} left' }),
  rowNone: 'None left',

  // ── When the next ones come ──
  // MONEY. To a subscriber who has used every song: `{n}` is what the next
  // month brings. The second where the day is known.
  usedUp: plural({
    other: "You've used all your songs this month. {n} more next month.",
  }),
  usedUpUntil: plural({
    other: "You've used all your songs this month. {n} more on {day}.",
  }),
  // MONEY. On the offer, over the plan, to a singer with an account whose
  // free song of the month is used. `{day}` is the 1st of the next month.
  nextFree: 'Your next free song comes on {day}.',
  // MONEY. There instead, to one whose email address is not confirmed yet:
  // an account brings one song a month free only once it is. The number is
  // always 1.
  confirmEmail: 'Confirm your email for 1 free song a month.',

  // ── How the subscription stands, in Settings ──
  // A row's name, one of three. `{day}` is the day the store charges the
  // next month and the next songs come. The singer may be of any gender: in
  // a language that would have to choose, say whether there is a
  // subscription.
  notSubscribed: 'Not subscribed',
  subscribed: 'Subscribed',
  renews: 'Subscribed, renews on {day}',

  // ── What the store answered to "Restore purchase" ──
  // One line, on the offer and in Settings. It found the subscription and
  // gave it to this device and account.
  restored: 'Your Mercury Pitch Cloud subscription is restored.',
  // The store account holds none.
  nothingToRestore: 'No Mercury Pitch Cloud subscription was found to restore.',
  // This build has no store to ask.
  purchasesUnavailable: 'Purchases are not available yet.',
  // The store answered with an error.
  restoreFailed:
    'The store could not restore purchases. Try again in a moment.',
  // A notice after signing in: a subscription bought on this device before
  // there was an account now belongs to the account.
  carried: 'Your Mercury Pitch Cloud subscription is on this account now.',
} as const

export type KaraokeSongsMessages = typeof EN

export const KARAOKE_SONGS = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-songs-cloud',
  EN,
  {},
)
