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

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── Rows in Settings ──
  // For a singer without the subscription: opens the sheet that offers it.
  // The offer's title stands under it, smaller.
  seePlan: 'See the plan',
  // For a subscriber: opens the store's own page, where the subscription is
  // changed or canceled. On the Delete account screen too. The stores have
  // words for it in each language: use the App Store's.
  manage: 'Manage subscription',
  // Under the rows, once that row has sent the singer to the store's page
  // outside the app, which the app cannot see open or not: the way to the
  // same page by hand. `appStore` on an iPhone or an iPad: the name of its
  // Settings app, the singer's own name at the top of it, and the row there,
  // as the system writes them in the language. `googlePlay` on Android: the
  // singer's picture in Google Play, and the row in its menu.
  managePath: select({
    appStore:
      "If the App Store didn't open: Settings, your name, Subscriptions.",
    googlePlay:
      "If Google Play didn't open: your picture there, Payments & subscriptions.",
  }),

  // ── The first row while the device is signed out of an account ──
  // Our server then names nobody, so nothing can be said of the songs. The
  // row opens the sign-in. Each has a smaller line under it.
  // The account has the subscription, as it stood at the sign-out.
  onAccount: 'Subscribed on your account',
  onAccountLine: 'Sign in to use your songs',
  // The iPhone's own Apple account pays for it, whoever is signed in here.
  // Name that account as Apple does in the language. The line under it with
  // nobody signed in is `onAccountLine`.
  onPhone: 'Subscribed with your Apple Account',
  // Under that, signed in to an account that does not have it as far as our
  // server knows: another one may, or a renewal is still on its way. The row
  // `restorePurchase`, further down, brings it here.
  onPhoneWithout: 'Not on this Mercury Pitch account yet',
  // Or it is not known.
  signedOut: 'Signed out',
  signedOutLine: 'Sign in to see your subscription',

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

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: a slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font.
 *
 *   seePlan, manage  a row's name beside its chevron, 258 px of Inter 400 at
 *                    15 px (7.41 px a character)
 *   deleteTitle      a group's title, 322 px of Inter 500 at 11 px in
 *                    capitals, 0.04 em apart (7.15)
 *
 * deleteLabel wraps, as do the lines under it and under the rows: its
 * English fills its 288 px.
 */
const BUDGETS = {
  seePlan: 34,
  manage: 34,
  deleteTitle: 45,
} as const

export const CLOUD_GROUP = /* @__PURE__ */ defineCopy(
  'i18n:cloud-group',
  EN,
  {
    es: () => import('./cloud-group.cloud.messages.es'),
    de: () => import('./cloud-group.cloud.messages.de'),
    fr: () => import('./cloud-group.cloud.messages.fr'),
    it: () => import('./cloud-group.cloud.messages.it'),
    hr: () => import('./cloud-group.cloud.messages.hr'),
  },
  { budgets: BUDGETS },
)
