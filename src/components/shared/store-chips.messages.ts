// ============================================================
// The two stores' chips, the messages
// ============================================================
//
// TRANSLATOR NOTE. Two chips under a singer's result on the website, one for
// the App Store and one for Google Play. Until the app is in a store, its
// chip says "Coming soon" over the store's name and opens a short film of the
// app. Once it is there, the store's own badge takes the chip's place: a
// picture with words in it.
//
// App Store, Google Play, YouTube and MercuryPitch are names.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // The two chips' name, to a screen reader.
  name: 'MercuryPitch phone apps',
  // On a chip, in small letters over the store's name.
  soon: 'Coming soon',
  // The whole chip, to a screen reader. {store} is "App Store" or "Google
  // Play".
  soonName:
    'Coming soon: {store}. Opens a video of the app on YouTube, in a new tab.',
  // The words in the stores' badges, for somebody who cannot see them. Each
  // store writes its badge in every language itself: take its words, and its
  // picture with them (public/stores), never words of our own.
  badge: select({
    'app-store': 'Download on the App Store',
    'google-play': 'Get it on Google Play',
  }),
} as const

export type StoreChipsMessages = typeof EN

/**
 * The longest text the tight slot holds at 390 px, measured in the web build:
 *
 *   soon    on both chips in one row of 342 px, JetBrains Mono 500 at 10.5 px
 *           in capitals, 1.26 px apart (7.56 px a character). More, and the
 *           second chip goes under the first
 */
const BUDGETS = {
  soon: 14,
} as const

export const STORE_CHIPS = /* @__PURE__ */ defineCopy(
  'i18n:store-chips',
  EN,
  {
    es: () => import('./store-chips.messages.es'),
    de: () => import('./store-chips.messages.de'),
    fr: () => import('./store-chips.messages.fr'),
    it: () => import('./store-chips.messages.it'),
    hr: () => import('./store-chips.messages.hr'),
  },
  { budgets: BUDGETS },
)
