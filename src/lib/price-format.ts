// ============================================================
// A price in words, and the dated price beside it
// ============================================================
//
// The worker decides who is sent a dated price (seesDatedPrice in
// workers/db-worker/src/billing-core.ts) and keeps the price lists
// (workers/db-worker/src/price-list.ts).
//
// The words are messages, which most pages have no use for: a service that
// every page loads takes the types from here and nothing else.

import { formatDay, formatFixed, formatNumber } from '@/lib/i18n/format'
import { appLocale } from '@/lib/i18n/locale'
import { PRICE_FORMAT } from './price-format.messages'

/** What a plan cost on a named day. */
export interface PriceReference {
  /** Minor units, in the plan's currency. */
  amount: number
  /** YYYY-MM-DD. */
  date: string
}

/** What the worker sends with a plan. */
export interface DatedPrice {
  /** The price of a named day, shown beside the price; null on what isn't on
   *  sale and for a visitor who isn't shown it. Absent on an older
   *  db-worker. */
  reference?: PriceReference | null
}

/** What the worker sends with the prices. */
export interface PriceLists {
  /** The published price lists, newest first. Absent on an older db-worker. */
  priceLists?: Array<{ path: string; publishedAt: string }>
}

/** A sum of money. A page in English writes it as the visitor's own browser
 *  does, "€5.00" or "5,00 €"; one in another language as that language does. */
function moneyOf(amount: number, currency: string): string {
  const style = { style: 'currency', currency } as const
  return appLocale() === 'en'
    ? new Intl.NumberFormat(undefined, style).format(amount)
    : formatNumber(amount, style)
}

/** Render a price: null → "Soon", 0 → "Free", else a localized currency. */
export function formatPrice(amount: number | null, currency: string): string {
  if (amount == null) return PRICE_FORMAT.soon
  if (amount === 0) return PRICE_FORMAT.free
  const code = currency.toUpperCase()
  try {
    return moneyOf(amount / 100, code)
  } catch {
    // A currency `Intl` has never heard of.
    return `${formatFixed(amount / 100, 2)} ${code}`
  }
}

/**
 * The day a price is dated by, "10 September 2026". A Croatian page has it in
 * figures, "10.09.2026.", as the Croatian Ministry of the Economy writes it
 * in the wording it recommends (price-format.messages.ts `priceOn`).
 */
function priceDay(date: string): string {
  if (appLocale() === 'hr') {
    const [year, month, day] = date.split('-')
    return `${day}.${month}.${year}.`
  }
  return formatDay(new Date(date), { dateStyle: 'long', timeZone: 'UTC' })
}

/**
 * The line under a price: "Price on 10 September 2026: €5.00", or null where
 * the worker sends no dated price (seesDatedPrice in billing-core.ts).
 */
export function referencePriceLine(
  plan: DatedPrice & { currency: string },
): string | null {
  return referencePriceLines([plan])[0] ?? null
}

/**
 * The same for several prices in a row, in their order, with one line for
 * each day: "Price on 10 September 2026: €5.00, €10.00".
 */
export function referencePriceLines(
  plans: ReadonlyArray<DatedPrice & { currency: string }>,
): string[] {
  const byDay = new Map<string, string[]>()
  for (const { reference, currency } of plans) {
    if (reference == null) continue
    const prices = byDay.get(reference.date) ?? []
    prices.push(formatPrice(reference.amount, currency))
    byDay.set(reference.date, prices)
  }
  return [...byDay].map(([day, prices]) =>
    PRICE_FORMAT.priceOn({ day: priceDay(day), price: prices.join(', ') }),
  )
}
