// ============================================================
// Settings, Credits: the prices, the messages
// ============================================================
//
// TRANSLATOR NOTE. To sing a song in Karaoke, Mercury Pitch first separates
// it into the voice and the band. The visitor's own device can do that, for
// free, or our server does it, faster, and then it costs credits, which are
// bought in packs. This page shows what the visitor has, the ways to separate
// a song as cards of which one is chosen, and the packs with their prices.
//
//   separation   taking a song apart into the voice and the band
//   credits      bought ahead, one is spent on a song
//   pack         a number of credits for one price
//
// What a pack and a way is called, its short description and its badge come
// from our server and are the same in every language. A price that is not
// there yet reads "Soon" (price-format.messages.ts).

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // At the top, with the number beside it.
  yourCredits: 'Your credits',
  // A promise: "free forever" is meant.
  intro:
    'On-device separation is free forever. Credits only cover faster server-side processing.',
  // In the place of the cards: while the prices load, when they did not come,
  // and where nothing is sold.
  loading: 'Loading credit options…',
  notLoaded: 'Credit options are unavailable right now.',
  comingSoon: 'Credit packs are coming soon.',

  // ── The ways to separate a song ──
  // Over the cards: how our server takes the voice out of a song, and the
  // singer picks the one that is used from now on.
  processing: 'Processing: pick your default',
  // The tip over a card, and its name to a screen reader. {tier} is what the
  // way is called ("Cloud GPU").
  use: 'Use {tier} for vocal separation',
  tierSoon: '{tier} is coming soon',
  // The tag of the best one, short for "high quality", and the tip over it.
  // BS-RoFormer is the name of the program that does it.
  hq: 'HQ',
  hqTip: 'Studio-quality separation (BS-RoFormer)',
  // The tag of the chosen card.
  chosen: 'Selected',
  // The least a song costs there, in credits: "from 1 credit", large, with
  // "from" small. {price} is `cost`, which stands nowhere else.
  from: 'from {price}',
  cost: plural({ one: '{n} credit', other: '{n} credits' }),

  // ── The packs ──
  packs: 'Credit packs',
  // What is in a pack. {extra} is the credits that come on top, as "+ 30"
  // in a color of its own (launch-offer.messages.ts).
  inPack: plural({ other: '{n} credits' }),
  inPackWithExtra: plural({ other: '{n} {extra} credits' }),
  // For a pack that is not on sale yet.
  inPackSoon: 'Credits: Soon',
  // The button of a pack: buy it, make an account first (the window that
  // opens has a button of the same name, `create` in auth-modal.messages.ts),
  // or nothing, while nobody can buy.
  buy: 'Buy',
  createAccount: 'Create account',
  notNow: 'Unavailable',
  // The payment page did not open, and nobody said why.
  notStarted: 'Checkout failed',

  // ── At the foot ──
  // Links to our price lists, which are files that a spreadsheet opens: the
  // newest, and one of an earlier day.
  priceList: 'Price list (CSV)',
  priceListOf: 'Price list of {day} (CSV)',
} as const

export type PricingPanelMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 390 by
 * 844, where two cards stand side by side with 144 px in each:
 *
 *   hq         beside the name of the way: a second line past 41 px of Inter
 *              800 at 9.28 px (5.17 px a character)
 *   chosen     beside the name too, and it never wraps: 54 px of 700 at
 *              9.92 px, in capitals (6.75). One word of eight letters fills it
 *   buy, createAccount, notNow
 *              the button: 122 px of 600 at 12.8 px (6.25)
 */
const BUDGETS = {
  hq: 8,
  chosen: 8,
  buy: 18,
  createAccount: 18,
  notNow: 18,
} as const

export const PRICING_PANEL = /* @__PURE__ */ defineCopy(
  'i18n:pricing-panel',
  EN,
  {},
  { budgets: BUDGETS },
)
