// ============================================================
// A price in words, and the dated price beside it
// ============================================================
//
// The worker decides who is sent a dated price (seesDatedPrice in
// workers/db-worker/src/billing-core.ts) and keeps the price lists
// (workers/db-worker/src/price-list.ts).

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

/** Render a price: null → "Soon", 0 → "Free", else a localized currency. */
export function formatPrice(amount: number | null, currency: string): string {
  if (amount == null) return 'Soon'
  if (amount === 0) return 'Free'
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100)
  } catch {
    return `${(amount / 100).toFixed(2)} ${currency.toUpperCase()}`
  }
}

/**
 * The line under a price: "Price on 10 September 2026: €5.00", or null where
 * the worker sends no dated price (seesDatedPrice in billing-core.ts). The app
 * has no Croatian yet; a Croatian page says "Cijena na 10.09.2026.: 5,00 €",
 * the wording the Croatian Ministry of the Economy recommends.
 */
export function referencePriceLine(
  plan: DatedPrice & { currency: string },
): string | null {
  if (plan.reference == null) return null
  const { amount, date } = plan.reference
  const day = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(date))
  return `Price on ${day}: ${formatPrice(amount, plan.currency)}`
}
