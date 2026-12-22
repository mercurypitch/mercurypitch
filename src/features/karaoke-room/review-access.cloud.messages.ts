// ============================================================
// Google Play's review access, the messages: a code that gives a few songs
// ============================================================
//
// TRANSLATOR NOTE. Google reviews the Android app before it is in Google
// Play, and its reviewers cannot buy anything. The code Google was given is
// typed here, at the head of Settings, Karaoke, and gives the account a few
// songs, once. Every singer on Android sees the row, and hardly any has a use
// for it, so it says plainly whom it is for.
//
//   App review     Google's own word for looking at an app before it is
//                  published
//   review access  the songs the code gives
//   a song         one import into the Karaoke room, as in
//                  karaoke-songs.cloud.messages.ts
//
// Google Play is a name and stays as it is. `{n}` is how many songs the code
// gave, 1 to 5.
//
// On Android alone. An iOS app gives what it sells through the App Store only,
// so a build for iOS carries none of these words, in any language, and neither
// does a build without KARAOKE_IMPORT (karaoke-review-access.ts, and
// KaraokeReviewAccess.tsx in the app's Settings).

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── In Settings, Karaoke ──
  // The heading of a group of one row, then the row and the line under it. A
  // tap opens the field.
  group: 'App review',
  row: 'Review access',
  rowNote: "For Google Play's reviewers",
  // Over the field the code is typed in.
  code: 'Review code',
  // The button under it, and the same button while the server is asked.
  redeem: 'Redeem',
  checking: 'Checking…',

  // ── What the server answered ──
  // One line between the field and the button. The code was right, and the
  // songs are there.
  granted: plural({ one: '{n} song is yours.', other: '{n} songs are yours.' }),
  // It was right, and this account had its songs from it before.
  already: 'This account has its review songs already.',
  // It was not right.
  wrongCode: 'That code is not right.',
  // Too many codes were tried, from this account or its network.
  tooManyTries: 'Too many tries. Try again in an hour.',
  // It was right, and as many accounts as may have had their songs from it.
  usedUp: 'Review access is used up.',
  // No code has been given out yet, or this build has no server to ask.
  notAvailable: 'Review access is not available yet.',
  // The server answered with an error, then: it did not answer.
  notChecked: 'The code could not be checked. Try again.',
  noAnswer: 'The server could not be reached. Try again.',
} as const

export type ReviewAccessMessages = typeof EN

export const REVIEW_ACCESS = /* @__PURE__ */ defineCopy(
  'i18n:review-access-cloud',
  EN,
)
