// ============================================================
// Keep with Cloud, the messages: a free song and the launch gift
// ============================================================
//
// TRANSLATOR NOTE. Only a build with Mercury Pitch Cloud shows these, on
// the sheet that offers an account (keep.messages.ts) and only to a singer
// without the subscription: an account gets one karaoke song a month free,
// once its email is confirmed, and, while the launch gift runs, a new
// account gets some songs more.
//
//   a song         a karaoke song: a recording the singer brings, its
//                  voice taken out
//   confirmed      the account's email address checked, by a link or a
//                  code
//
// Read only where KARAOKE_IMPORT is on (account-copy.ts), so a build
// without Cloud carries none of these words, in any language.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // A row of the sheet.
  freeSong: '1 free karaoke song every month',
  // There instead on a device signed out of an account that has the
  // subscription: both are the account's. One row, two sentences.
  onAccount: 'Your subscription is on your account. Sign in to use your songs.',
  // Or on an iPhone whose own Apple account pays for the subscription, where
  // the app cannot tell which account has it. Two sentences. The first is the
  // title of the sheet after a purchase (`subscribed` in
  // cloud-offer.cloud.messages.ts).
  onPhone: "You're subscribed. Sign in to use your songs.",
  // In the small print, before the line on the Terms.
  freeSongEmail: 'The free song is yours once your email is confirmed.',
  // A row while the launch gift runs. Only a new account gets it.
  // `{songs}` is `giftSongs`.
  gift: 'Launch gift for new accounts: {songs}',
  // The same, with the gift's last day, `{day}`, as the app writes a date:
  // "1 January".
  giftUntil: 'Launch gift for new accounts: {songs}, until {day}',
  giftSongs: plural({ one: '{n} more song', other: '{n} more songs' }),
} as const

export type KeepCloudMessages = typeof EN

export const KEEP_CLOUD = /* @__PURE__ */ defineCopy('i18n:keep-cloud', EN, {
  es: () => import('./keep.cloud.messages.es'),
  de: () => import('./keep.cloud.messages.de'),
  fr: () => import('./keep.cloud.messages.fr'),
  it: () => import('./keep.cloud.messages.it'),
  hr: () => import('./keep.cloud.messages.hr'),
})
