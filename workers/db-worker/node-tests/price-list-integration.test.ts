// @vitest-environment node
//
// ── The dated price and the price list, from the database to the file ──
//
// What is shown and what is published come from the same rows, so each test
// changes a row as an operator does (one UPDATE) and reads both back: the
// prices endpoint the app draws from, and the CSV anybody can fetch.

import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PricingRow } from '../src/billing-core'
import { seesDatedPrice } from '../src/billing-core'
import worker from '../src/index'
import { publishPriceList } from '../src/price-list'
import { applyMigration, applyMigrations } from './sqlite-d1'
import type { Harness } from './stripe-harness'
import { call, openHarness } from './stripe-harness'

const HEADER =
  'NAZIV USLUGE;MALOPRODAJNA CIJENA (EUR);POSEBNI OBLIK PRODAJE;BAZNA CIJENA (EUR)'

interface Plan {
  id: string
  amount: number | null
  reference: { amount: number; date: string } | null
}
interface List {
  path: string
  fileName: string
  publishedAt: string
}

let h: Harness

/** A plan on sale, as an operator adds one. */
function sell(
  sqlite: DatabaseSync,
  id: string,
  row: {
    kind?: string
    label: string
    amount: number | null
    credits?: number | null
    days?: number | null
    customAmount?: 0 | 1
    priceId?: string | null
    order: number
  },
): void {
  sqlite
    .prepare(
      `INSERT OR REPLACE INTO pricingPlans
         (id, createdAt, updatedAt, kind, label, amount, currency, credits,
          stripePriceId, sortOrder, active, entitlementDays, customAmount)
       VALUES (?, '2026-07-05', '2026-07-05', ?, ?, ?, 'eur', ?, ?, ?, 1, ?, ?)`,
    )
    .run(
      id,
      row.kind ?? 'pack',
      row.label,
      row.amount,
      row.credits ?? null,
      row.priceId === undefined ? `price_test_${id}` : row.priceId,
      row.order,
      row.days ?? null,
      row.customAmount ?? 0,
    )
}

const at = (iso: string): void => {
  vi.setSystemTime(new Date(iso))
}

async function prices(): Promise<{ plans: Plan[]; lists: List[] }> {
  const { status, body } = await call(h, '/api/billing/pricing')
  expect(status).toBe(200)
  return {
    plans: [...(body.packs as Plan[]), ...(body.donations as Plan[])],
    lists: body.priceLists as List[],
  }
}

/** The file, asked for as a program would: no account, no origin. */
async function file(path: string): Promise<Response> {
  return worker.fetch(
    new Request(`https://api.test${path}`),
    h.env,
    {} as ExecutionContext,
  )
}

const today = async (): Promise<string[]> =>
  (await (await file('/api/billing/price-list.csv')).text())
    .trimEnd()
    .split('\r\n')

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  at('2026-12-26T10:00:00.000Z')
  h = openHarness()
  Object.assign(h.env, {
    PUBLIC_COMPANY_NAME: 'Test Seller',
    PUBLIC_COMPANY_STREET: 'Test Street 1',
    PUBLIC_COMPANY_CITY: '10000 Test City',
    SELLER_REGISTRY_NUMBER: '00000000',
  })
  h.sqlite.exec(`DELETE FROM pricingPlans WHERE kind IN ('pack', 'donation')`)
  sell(h.sqlite, 'pack-a', {
    label: 'Small',
    amount: 300,
    credits: 7,
    order: 1,
  })
  sell(h.sqlite, 'sup-a', {
    kind: 'donation',
    label: 'Bell',
    amount: 700,
    days: 30,
    order: 2,
  })
  h.sqlite.exec(
    `UPDATE pricingPlans SET referenceAmount = amount, referenceDate = '2026-09-10'
      WHERE kind IN ('pack', 'donation')`,
  )
})

afterEach(() => {
  h.close()
  vi.useRealTimers()
})

describe('the dated price', () => {
  it('stays when the price changes, and the file follows both', async () => {
    expect((await prices()).plans).toMatchObject([
      {
        id: 'pack-a',
        amount: 300,
        reference: { amount: 300, date: '2026-09-10' },
      },
      {
        id: 'sup-a',
        amount: 700,
        reference: { amount: 700, date: '2026-09-10' },
      },
    ])
    expect(await today()).toEqual([
      HEADER,
      'Small (7 credits);3,00;NE;3,00',
      'Bell (30 days);7,00;NE;7,00',
    ])

    h.sqlite.exec(`UPDATE pricingPlans SET amount = 450 WHERE id = 'pack-a'`)

    expect((await prices()).plans[0]).toMatchObject({
      amount: 450,
      reference: { amount: 300, date: '2026-09-10' },
    })
    expect((await today())[1]).toBe('Small (7 credits);4,50;NE;3,00')
  })

  it("is the first price and its day in Zagreb for what's sold later", async () => {
    sell(h.sqlite, 'pack-b', {
      label: 'Big',
      amount: 900,
      credits: 40,
      order: 3,
    })
    // Half past midnight in Zagreb, still the 14th in UTC.
    at('2027-01-14T23:30:00.000Z')
    const first = { amount: 900, date: '2027-01-15' }
    expect((await prices()).plans[1]).toMatchObject({ reference: first })

    at('2027-03-01T10:00:00.000Z')
    h.sqlite.exec(`UPDATE pricingPlans SET amount = 1000 WHERE id = 'pack-b'`)
    expect((await prices()).plans[1]).toMatchObject({
      amount: 1000,
      reference: first,
    })
    expect(await today()).toContain('Big (40 credits);10,00;NE;9,00')
  })

  it('is kept by the first of two that read a new plan at once', async () => {
    sell(h.sqlite, 'pack-b', { label: 'Big', amount: 900, order: 3 })
    const { results } = await h.env.DB.prepare(
      'SELECT * FROM pricingPlans WHERE active = 1 ORDER BY sortOrder',
    ).all<PricingRow>()
    await publishPriceList(
      h.env.DB,
      results,
      undefined,
      new Date('2027-01-14T10:00Z'),
    )
    // The second still holds the rows from before the first one wrote.
    await publishPriceList(
      h.env.DB,
      results,
      undefined,
      new Date('2027-01-15T10:00Z'),
    )
    expect((await prices()).plans[1]).toMatchObject({
      reference: { amount: 900, date: '2027-01-14' },
    })
  })

  it('can be corrected, and the line and the file follow', async () => {
    await today()
    h.sqlite.exec(
      `UPDATE pricingPlans SET referenceAmount = 250, referenceDate = '2026-09-09'
        WHERE id = 'pack-a'`,
    )
    expect((await prices()).plans[0]).toMatchObject({
      amount: 300,
      reference: { amount: 250, date: '2026-09-09' },
    })
    expect((await today())[1]).toBe('Small (7 credits);3,00;NE;2,50')
  })

  it("is on nothing that isn't sold for an amount of its own", async () => {
    sell(h.sqlite, 'soon', { label: 'Soon', amount: null, order: 3 })
    sell(h.sqlite, 'unwired', {
      label: 'Unwired',
      amount: 900,
      priceId: null,
      order: 4,
    })
    sell(h.sqlite, 'sup-any', {
      kind: 'donation',
      label: 'Any',
      amount: null,
      customAmount: 1,
      order: 5,
    })
    const { plans } = await prices()
    const without = plans.filter((plan) => plan.reference === null)
    expect(without.map((plan) => plan.id).sort()).toEqual([
      'soon',
      'sup-any',
      'unwired',
    ])
    expect(await today()).toHaveLength(3)
  })
})

describe('who sees the dated price', () => {
  /** The prices as a visitor from `country` gets them from the worker. */
  async function from(country?: string): Promise<Response> {
    const request = new Request('https://api.test/api/billing/pricing')
    Object.defineProperty(request, 'cf', { value: { country } })
    return worker.fetch(request, h.env, {} as ExecutionContext)
  }
  const dated = async (country?: string): Promise<boolean> => {
    const { packs } = (await (await from(country)).json()) as { packs: Plan[] }
    return packs[0].reference !== null
  }

  it('is a visitor in Croatia, and one whose country is not known', async () => {
    for (const country of ['HR', undefined, 'XX', 'T1']) {
      expect(await dated(country), String(country)).toBe(true)
    }
    for (const country of ['DE', 'SI', 'US']) {
      expect(await dated(country), country).toBe(false)
    }
  })

  it('is everybody with one word changed', () => {
    expect(seesDatedPrice('DE', 'everybody')).toBe(true)
    expect(seesDatedPrice('DE', 'croatia')).toBe(false)
  })

  it('never reaches a cache shared by two countries', async () => {
    expect((await from('HR')).headers.get('Cache-Control')).toBe(
      'private, max-age=60',
    )
  })

  it('has nothing to do with the file, which is the same for all', async () => {
    const request = new Request('https://api.test/api/billing/price-list.csv')
    Object.defineProperty(request, 'cf', { value: { country: 'DE' } })
    const abroad = await worker.fetch(request, h.env, {} as ExecutionContext)
    expect((await abroad.text()).trimEnd().split('\r\n')).toEqual(await today())
  })
})

describe('the published lists', () => {
  it('names the file with the registry number, shop, address, mark, kind, number and Zagreb time', async () => {
    const res = await file('/api/billing/price-list.csv')
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toBe('text/csv; charset=utf-8')
    const [list] = (await prices()).lists
    expect(list.fileName).toBe(
      '00000000_webshop_Test Street 1 10000 Test City_WEB1_USLUGE_1_20261226_1100.csv',
    )
    expect(res.headers.get('Content-Disposition')).toContain(
      encodeURIComponent(list.fileName),
    )
  })

  it('still publishes without SELLER_REGISTRY_NUMBER, starting the name at webshop', async () => {
    delete h.env.SELLER_REGISTRY_NUMBER
    const res = await file('/api/billing/price-list.csv')
    expect(res.status).toBe(200)
    const [list] = (await prices()).lists
    expect(list.fileName).toBe(
      'webshop_Test Street 1 10000 Test City_WEB1_USLUGE_1_20261226_1100.csv',
    )
  })

  it('leaves earlier published lists untouched and publishes the new form as the next number', async () => {
    const oldName =
      'webshop_Test Street 1 10000 Test City_P-01_1_25.12.2026_11:00.csv'
    const oldCsv =
      'Naziv usluge,Maloprodajna cijena,Valuta,Poseban oblik prodaje,Dodatna cijena,Datum dodatne cijene\r\n' +
      'Small (7 credits),3.00,EUR,,3.00,10.09.2026.\r\n'
    h.sqlite
      .prepare(
        `INSERT INTO priceLists (number, publishedAt, fileName, csv)
         VALUES (1, '2026-12-25T10:00:00.000Z', ?, ?)`,
      )
      .run(oldName, oldCsv)

    expect(await today()).toEqual([
      HEADER,
      'Small (7 credits);3,00;NE;3,00',
      'Bell (30 days);7,00;NE;7,00',
    ])

    const { lists } = await prices()
    expect(lists.map((list) => list.fileName)).toEqual([
      '00000000_webshop_Test Street 1 10000 Test City_WEB1_USLUGE_2_20261226_1100.csv',
      oldName,
    ])
    expect(lists[0].path).toBe('/api/billing/price-list.csv')
    const archived = await file(lists[1].path)
    expect(archived.status).toBe(200)
    expect(await archived.text()).toBe(oldCsv)
  })

  it('publishes once for the same prices, however often they are read', async () => {
    await Promise.all([prices(), today(), prices()])
    at('2027-01-02T10:00:00.000Z')
    expect((await prices()).lists).toHaveLength(1)
  })

  it('links an earlier list for 30 days after it was replaced, and keeps the file', async () => {
    const before = await today()
    at('2027-01-10T10:00:00.000Z')
    h.sqlite.exec(`UPDATE pricingPlans SET amount = 450 WHERE id = 'pack-a'`)

    const { lists } = await prices()
    expect(lists.map((list) => list.publishedAt)).toEqual([
      '2027-01-10T10:00:00.000Z',
      '2026-12-26T10:00:00.000Z',
    ])
    const earlier = await file(lists[1].path)
    expect((await earlier.text()).trimEnd().split('\r\n')).toEqual(before)

    at('2027-02-09T10:00:00.000Z')
    expect((await prices()).lists).toHaveLength(2)
    at('2027-02-09T10:00:00.001Z')
    expect((await prices()).lists).toHaveLength(1)
    expect((await file(lists[1].path)).status).toBe(200)
  })

  it('is published by the cron when nobody looked', async () => {
    await today()
    h.sqlite.exec(`UPDATE pricingPlans SET amount = 450 WHERE id = 'pack-a'`)
    at('2027-01-10T06:17:00.000Z')
    await worker.scheduled(
      { cron: '17 */6 * * *' } as ScheduledController,
      h.env,
      {} as ExecutionContext,
    )
    const rows = h.sqlite
      .prepare('SELECT number, publishedAt FROM priceLists ORDER BY number')
      .all()
    expect(rows).toMatchObject([
      { number: 1 },
      { number: 2, publishedAt: '2027-01-10T06:17:00.000Z' },
    ])
  })

  it('can be read by any site and any program, and nothing else can', async () => {
    const ask = (path: string, init: RequestInit): Promise<Response> =>
      worker.fetch(
        new Request(`https://api.test/api/billing/${path}`, init),
        h.env,
        {} as ExecutionContext,
      )
    const headers = { Origin: 'https://prices.example' }
    const file = await ask('price-list.csv', { headers })
    expect(file.status).toBe(200)
    expect(file.headers.get('Access-Control-Allow-Origin')).toBe('*')

    const head = await ask('price-list.csv', { method: 'HEAD', headers })
    expect(head.status).toBe(200)
    expect(head.headers.get('Content-Type')).toContain('text/csv')
    expect(await head.text()).toBe('')

    expect((await ask('pricing', { headers })).status).toBe(403)
    expect((await ask('me', { headers })).status).toBe(403)
    const post = await ask('price-list.csv', { method: 'POST', headers })
    expect(post.status).toBe(403)
  })

  it('serves robots.txt allowing only the price list paths and nothing else', async () => {
    const res = await file('/robots.txt')
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toBe('text/plain; charset=utf-8')
    expect(await res.text()).toBe(
      [
        'User-agent: *',
        'Allow: /api/billing/price-list.csv',
        'Allow: /api/billing/price-lists/',
        'Disallow: /',
        '',
      ].join('\n'),
    )

    const head = await worker.fetch(
      new Request('https://api.test/robots.txt', { method: 'HEAD' }),
      h.env,
      {} as ExecutionContext,
    )
    expect(head.status).toBe(200)
    expect(head.headers.get('Content-Type')).toBe('text/plain; charset=utf-8')
    expect(await head.text()).toBe('')

    const post = await worker.fetch(
      new Request('https://api.test/robots.txt', { method: 'POST' }),
      h.env,
      {} as ExecutionContext,
    )
    expect(post.status).toBe(404)

    const crossOrigin = await worker.fetch(
      new Request('https://api.test/robots.txt', {
        headers: { Origin: 'https://prices.example' },
      }),
      h.env,
      {} as ExecutionContext,
    )
    expect(crossOrigin.status).toBe(403)
  })

  it('quotes a name with a semicolon or a quote in it, and leaves commas alone', async () => {
    h.sqlite.exec(
      `UPDATE pricingPlans SET label = 'Small, "odd"; a' WHERE id = 'pack-a'`,
    )
    expect((await today())[1]).toBe(
      '"Small, ""odd""; a (7 credits)";3,00;NE;3,00',
    )
  })

  it('answers 404 for a name there is no list of', async () => {
    for (const name of ['nothing.csv', '%', '..%2Fpricing']) {
      expect((await file(`/api/billing/price-lists/${name}`)).status).toBe(404)
    }
  })

  it('still sells when the list cannot be written', async () => {
    h.sqlite.exec('DROP TABLE priceLists')
    const { status, body } = await call(h, '/api/billing/pricing')
    expect(status).toBe(200)
    expect(body.priceLists).toEqual([])
    expect(body.packs).toMatchObject([{ id: 'pack-a', amount: 300 }])
  })
})

describe('0075 on a database with prices', () => {
  it('dates what is on sale and touches nothing else', () => {
    const sqlite = new DatabaseSync(':memory:')
    applyMigrations(sqlite, '0075_price_list.sql')
    sell(sqlite, 'pack-a', { label: 'Small', amount: 300, order: 1 })
    sell(sqlite, 'unwired', {
      label: 'U',
      amount: 300,
      priceId: null,
      order: 2,
    })
    const read = (): unknown[] =>
      sqlite.prepare('SELECT * FROM pricingPlans ORDER BY id').all()
    const before = read() as Array<Record<string, unknown>>
    applyMigration(sqlite, '0075_price_list.sql')
    expect(read()).toEqual(
      before.map((row) => ({
        ...row,
        referenceAmount: row.id === 'pack-a' ? 300 : null,
        referenceDate: row.id === 'pack-a' ? '2026-09-10' : null,
      })),
    )
    sqlite.close()
  })
})
