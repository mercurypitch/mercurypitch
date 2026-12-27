// ============================================================
// Price list — the base price beside each price, and the CSV file
// ============================================================
//
// Two regulations of the Croatian Ministry of the Economy (Narodne novine
// 132/2026, items 1583 and 1584) shape this file: a price is shown together
// with the base price of 10 September 2026, or the first price and its date
// for what was first sold later, and the whole list is published as a .csv
// file a machine can fetch. The base price is shown to visitors in Croatia
// (seesDatedPrice in billing-core.ts, where one word shows it to everybody);
// the file is open to all.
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
// last 30 days (item 1584 requires 15).

import type { PricingRow } from './billing-core'
import { isSold } from './billing-core'

/** Days an earlier list stays linked after the next one replaced it. */
export const PRICE_LIST_DAYS = 30

const BILLING_PREFIX = '/api/billing/'
const LIST_ROUTE = 'price-list.csv'
const LISTS_ROUTE = 'price-lists/'

/** API robots.txt: allows automated programs to fetch the published price lists
 *  (NN 132/2026 item 1584 art. 5) and disallows every other API path. */
export const PRICE_LIST_ROBOTS_TXT = [
  'User-agent: *',
  `Allow: ${BILLING_PREFIX}${LIST_ROUTE}`,
  `Allow: ${BILLING_PREFIX}${LISTS_ROUTE}`,
  'Disallow: /',
  '',
].join('\n')

const SHOP_KIND = 'webshop'
const POINT_OF_SALE = 'WEB1'
const LIST_KIND = 'USLUGE'

/** Seller identity segments placed in the published CSV file name. */
export interface PriceListSeller {
  address?: string
  registryNumber?: string
}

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

/** The day and the time in Zagreb, which the base-price date and file name use. */
export function zagrebTime(at: Date): { day: string; time: string } {
  const part = Object.fromEntries(
    ZAGREB.formatToParts(at).map((p) => [p.type, p.value]),
  )
  return {
    day: `${part.year}-${part.month}-${part.day}`,
    time: `${part.hour}:${part.minute}`,
  }
}

/** Minor units formatted with two decimals and a decimal comma ("3,00"). */
const major = (minor: number): string =>
  (minor / 100).toFixed(2).replace('.', ',')

/** A semicolon-delimited CSV field, quoted when it has to be. */
function field(value: string): string {
  return /[";\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value
}

/** What is sold, in the list's words: the plan's name and what it holds. */
function serviceName(row: PricingRow): string {
  if (row.credits !== null && row.credits > 0) {
    return `${row.label} (${row.credits} credits)`
  }
  const days = row.entitlementDays ?? 0
  return days > 0 ? `${row.label} (${days} days)` : row.label
}

// NN 132/2026 item 1584, art. 3(3)-(4) and art. 6(7).
const COLUMNS = [
  'NAZIV USLUGE',
  'MALOPRODAJNA CIJENA (EUR)',
  'POSEBNI OBLIK PRODAJE',
  'BAZNA CIJENA (EUR)',
]

/** The list: a line for each plan on sale, in the order the app shows them. */
export function priceListCsv(rows: readonly PricingRow[]): string {
  const lines = rows.filter(isSold).map((row) => {
    const { referenceAmount } = row
    return [
      serviceName(row),
      major(row.amount ?? 0),
      row.specialSale === true || row.specialSale === 1 ? 'DA' : 'NE',
      referenceAmount == null ? '' : major(referenceAmount),
    ]
  })
  return [COLUMNS, ...lines]
    .map((line) => `${line.map(field).join(';')}\r\n`)
    .join('')
}

/** The file name's parts around the list number: optional registry number,
 *  shop kind, seller address, point-of-sale mark and list kind before the
 *  number, then the Zagreb publication time as YYYYMMDD_HHMM. */
function fileNameParts(
  seller: PriceListSeller | undefined,
  at: Date,
): [before: string, after: string] {
  const { day, time } = zagrebTime(at)
  const registry = (seller?.registryNumber ?? '')
    .trim()
    .replaceAll(/[\s_/\\"]+/g, '')
  const place =
    (seller?.address ?? '').replaceAll(/[\s_/\\"]+/g, ' ').trim() ||
    'mercurypitch.com'
  const head = [
    ...(registry === '' ? [] : [registry]),
    SHOP_KIND,
    place,
    POINT_OF_SALE,
    LIST_KIND,
  ].join('_')
  const stamp = `${day.replaceAll('-', '')}_${time.replaceAll(':', '')}`
  return [`${head}_`, `_${stamp}.csv`]
}

/** Full CSV file name for one published list number (NN 132/2026 item 1584 art. 6(3)). */
export function priceListFileName(
  seller: PriceListSeller | undefined,
  number: number,
  at: Date,
): string {
  const [before, after] = fileNameParts(seller, at)
  return `${before}${number}${after}`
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
  seller: PriceListSeller | undefined,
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
  const [before, after] = fileNameParts(seller, now)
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
      path: `${BILLING_PREFIX}${i === 0 ? LIST_ROUTE : LISTS_ROUTE + encodeURIComponent(fileName)}`,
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
  return (
    pathname.startsWith(BILLING_PREFIX) &&
    isPriceListRoute(pathname.slice(BILLING_PREFIX.length))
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
