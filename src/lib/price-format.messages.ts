// ============================================================
// A price, the messages: what stands in its place, and what it was
// ============================================================
//
// TRANSLATOR NOTE. In Settings, Credits, a price stands on every pack of
// credits, on every way to split a song and on every donation. The price
// itself is written in figures, "€5.00". These are the words that take its
// place, and the line under it that says what it was on a named day.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // It costs nothing. Also beside "On this device", where a split is free.
  free: 'Free',
  // Not on sale yet: in the place of the price, and on the button under it,
  // which cannot be pressed.
  soon: 'Soon',
  // LEGAL. Under a price, small: "Price on 10 September 2026: €5.00". A shop
  // has to show it beside its prices in Croatia. The Croatian Ministry of the
  // Economy recommends the wording "Cijena na 10.09.2026.: 5,00 €", so on a
  // Croatian page {day} comes in figures as it is written there, and in every
  // other language with the name of the month.
  priceOn: 'Price on {day}: {price}',
} as const

export type PriceFormatMessages = typeof EN

/**
 * The longest text the one tight slot holds, measured in the web build at 390
 * by 844: the button of a pack or a donation has 122 px of Inter 600 at 12.8 px
 * (6.25 px a character). In the place of the price there is room for more.
 */
const BUDGETS = {
  soon: 18,
} as const

export const PRICE_FORMAT = /* @__PURE__ */ defineCopy(
  'i18n:price-format',
  EN,
  {},
  { budgets: BUDGETS },
)
