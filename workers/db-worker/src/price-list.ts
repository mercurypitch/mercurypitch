// ============================================================
// Price list — the dated price beside each price, and the CSV file
// ============================================================
//
// Two decisions of the Croatian government (Narodne novine 101/2026 and
// 110/2026) shape this file: a price is shown together with the price of
// 10 September 2026, or the first price and its date for what was first sold
// later, and the whole list is published as a .csv file a machine can fetch.
// The price is shown to visitors in Croatia (seesDatedPrice in
// billing-core.ts, where one word shows it to everybody); the file is open to
// all.
//
// Both come from the pricingPlans rows the app shows its prices from, so
// neither can say anything else:
//
//   GET /api/billing/pricing              each plan's `reference`, and
//                                         `priceLists`: the lists to link
//   GET /api/billing/price-list.csv       today's list
//   GET /api/billing/price-lists/<name>   any list, by its file name
//
// A new list is written the first time anything reads the prices after they
// changed (`publishPriceList`): the prices endpoint, the file itself, or the
// cron. An earlier list is never removed; the app links those replaced in the
// last 30 days.

import type { PricingRow } from './billing-core'
import { isSold } from './billing-core'

/** Days an earlier list stays linked after the next one replaced it. */
export const PRICE_LIST_DAYS = 30

const LIST_ROUTE = 'price-list.csv'
const LISTS_ROUTE = 'price-lists/'

/** One list, as the app links it. */
export interface PriceListLink {
  /** The path on this API: the newest list's never changes. */
  path: string
  fileName: string
  /** ISO, UTC. */
  publishedAt: string
}

interface PriceListRow {
  number: number
  publishedAt: string
  fileName: string
}

const ZAGREB = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Zagreb',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** The day and the time in Zagreb, which the date and the file name use. */
export function zagrebTime(at: Date): { day: string; time: string } {
  const part = Object.fromEntries(
    ZAGREB.formatToParts(at).map((p) => [p.type, p.value]),
  )
  return {
    day: `${part.year}-${part.month}-${part.day}`,
    time: `${part.hour}:${part.minute}`,
  }
}

/** "10.09.2026." from "2026-09-10". */
function croatianDate(day: string): string {
  const [year, month, date] = day.split('-')
  return `${date}.${month}.${year}.`
}

const major = (minor: number): string => (minor / 100).toFixed(2)

/** A CSV field, quoted when it has to be. */
function field(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value
}

/** What is sold, in the list's words: the plan's name and what it holds. */
function serviceName(row: PricingRow): string {
  if (row.credits !== null && row.credits > 0) {
    return `${row.label} (${row.credits} credits)`
  }
  const days = row.entitlementDays ?? 0
  return days > 0 ? `${row.label} (${days} days)` : row.label
}

const COLUMNS = [
  'Naziv usluge',
  'Maloprodajna cijena',
  'Valuta',
  'Poseban oblik prodaje',
  'Dodatna cijena',
  'Datum dodatne cijene',
]

/** The list: a line for each plan on sale, in the order the app shows them.
 *  There are no sales or discounts, so that column is empty. */
export function priceListCsv(rows: readonly PricingRow[]): string {
  const lines = rows.filter(isSold).map((row) => {
    const { referenceAmount, referenceDate } = row
    return [
      serviceName(row),
      major(row.amount ?? 0),
      row.currency.toUpperCase(),
      '',
      referenceAmount == null ? '' : major(referenceAmount),
      referenceDate == null ? '' : croatianDate(referenceDate),
    ]
  })
  return [COLUMNS, ...lines]
    .map((line) => `${line.map(field).join(',')}\r\n`)
    .join('')
}

/** The file name's parts around the number: the kind of shop, its address and
 *  its mark, then the day and the time. The address is the seller's, which
 *  the worker has as vars (mailSender in email.ts); without it, the site's. */
function fileNameParts(
  address: string | undefined,
  at: Date,
): [before: string, after: string] {
  const { day, time } = zagrebTime(at)
  const place = (address ?? 'mercurypitch.com').replaceAll(/[\s_/\\"]+/g, ' ')
  const [year, month, date] = day.split('-')
  return [
    `webshop_${place.trim()}_P-01_`,
    `_${date}.${month}.${year}_${time}.csv`,
  ]
}

/**
 * Brings the price list up to the rows: dates what is on sale for the first
 * time, and writes a new list when it differs from the newest one. Each write
 * is one statement that looks before it writes, so two requests at the same
 * moment publish one list. Returns the rows with their dates.
 */
export async function publishPriceList(
  db: D1Database,
  rows: readonly PricingRow[],
  address: string | undefined,
  now: Date,
): Promise<PricingRow[]> {
  const today = zagrebTime(now).day
  const dated: PricingRow[] = []
  for (const row of rows) {
    if (!isSold(row) || row.referenceAmount != null) {
      dated.push(row)
      continue
    }
    await db
      .prepare(
        `UPDATE pricingPlans SET referenceAmount = ?, referenceDate = ?
          WHERE id = ? AND referenceAmount IS NULL`,
      )
      .bind(row.amount, today, row.id)
      .run()
    dated.push({ ...row, referenceAmount: row.amount, referenceDate: today })
  }
  const [before, after] = fileNameParts(address, now)
  const csv = priceListCsv(dated)
  await db
    .prepare(
      `INSERT INTO priceLists (number, publishedAt, fileName, csv)
       SELECT next, ?1, ?2 || next || ?3, ?4
         FROM (SELECT COALESCE(MAX(number), 0) + 1 AS next FROM priceLists)
        WHERE ?4 IS NOT (SELECT csv FROM priceLists ORDER BY number DESC LIMIT 1)`,
    )
    .bind(now.toISOString(), before, after, csv)
    .run()
  return dated
}

/** The lists the app links, newest first: today's, and each one that was
 *  replaced in the last PRICE_LIST_DAYS days. */
export async function priceListLinks(
  db: D1Database,
  now: Date,
): Promise<PriceListLink[]> {
  const { results } = await db
    .prepare(
      'SELECT number, publishedAt, fileName FROM priceLists ORDER BY number DESC',
    )
    .all<PriceListRow>()
  const since = now.getTime() - PRICE_LIST_DAYS * 86_400_000
  return results
    .filter(
      (_, i) => i === 0 || Date.parse(results[i - 1].publishedAt) >= since,
    )
    .map(({ fileName, publishedAt }, i) => ({
      path: `/api/billing/${i === 0 ? LIST_ROUTE : LISTS_ROUTE + encodeURIComponent(fileName)}`,
      fileName,
      publishedAt,
    }))
}

function csvFile(
  row: { fileName: string; csv: string },
  age: number,
): Response {
  // A plain name for a client that reads only that, and the real one.
  const plain = row.fileName.replaceAll(/[^\w. -]/g, '-')
  return new Response(row.csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${plain}"; filename*=UTF-8''${encodeURIComponent(row.fileName)}`,
      'Cache-Control': `public, max-age=${age}`,
      'Access-Control-Allow-Origin': '*',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

/** Whether a billing route (after /api/billing/) is one of the files. */
export function isPriceListRoute(route: string): boolean {
  return route === LIST_ROUTE || route.startsWith(LISTS_ROUTE)
}

/** The same for a whole path. */
export function isPriceListPath(pathname: string): boolean {
  const billing = '/api/billing/'
  return (
    pathname.startsWith(billing) &&
    isPriceListRoute(pathname.slice(billing.length))
  )
}

/** A price list as a file, or null when there is none of that name. Today's
 *  is up to date once the caller has called publishPriceList. */
export async function readPriceList(
  db: D1Database,
  route: string,
): Promise<Response | null> {
  if (route === LIST_ROUTE) {
    const row = await db
      .prepare(
        'SELECT fileName, csv FROM priceLists ORDER BY number DESC LIMIT 1',
      )
      .first<{ fileName: string; csv: string }>()
    return row === null ? null : csvFile(row, 60)
  }
  let fileName: string
  try {
    fileName = decodeURIComponent(route.slice(LISTS_ROUTE.length))
  } catch {
    return null
  }
  const row = await db
    .prepare('SELECT fileName, csv FROM priceLists WHERE fileName = ?')
    .bind(fileName)
    .first<{ fileName: string; csv: string }>()
  return row === null ? null : csvFile(row, 3600)
}
