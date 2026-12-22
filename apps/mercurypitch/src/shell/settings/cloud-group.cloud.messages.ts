// ============================================================
// The subscription in Settings, the messages: see it, manage it, and what
// deleting an account does not do
// ============================================================
//
// TRANSLATOR NOTE. Settings has a group named Mercury Pitch Cloud, after the
// app's one subscription: how it stands, the songs left, and these rows. The
// Delete account screen has a group of its own on the subscription, over its
// button. The other lines of both are in karaoke-songs.cloud.messages.ts and
// cloud-offer.cloud.messages.ts.
//
// Mercury Pitch Cloud, Apple and Google are names, kept in every language.
//
// Read only where KARAOKE_IMPORT is on (CloudGroup.tsx and
// DeleteAccountCloud.tsx are behind it), so a build without Cloud carries
// none of these words, in any language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── Rows in Settings ──
  // For a singer without the subscription: opens the sheet that offers it.
  // The offer's title stands under it, smaller.
  seePlan: 'See the plan',
  // For a subscriber: opens the store's own page, where the subscription is
  // changed or canceled. On the Delete account screen too. The stores have
  // words for it in each language: use the App Store's.
  manage: 'Manage subscription',
  // Under the rows, when that page did not open.
  manageFailed:
    'The subscription page could not be opened. Try again in a moment.',

  // ── On the Delete account screen ──
  // LEGAL. The website's page on deleting an account says these three in the
  // same words (delete-account.html), and the owner reads their translation
  // before it ships. The group's name, over the other two: everyone reads
  // it, subscriber or not.
  deleteTitle: 'If you subscribe to Mercury Pitch Cloud',
  // A row, and the smaller text under it. "It" is the subscription. The
  // store bills it, not Mercury Pitch, and goes on every month until the
  // singer cancels there. So it has to be canceled first: that is what the
  // two must say, whichever store the subscription is with.
  deleteLabel: 'Deleting your account does not cancel it',
  deleteLine:
    'Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account.',
} as const

export type CloudGroupMessages = typeof EN

export const CLOUD_GROUP = /* @__PURE__ */ defineCopy(
  'i18n:cloud-group',
  EN,
  {},
)
