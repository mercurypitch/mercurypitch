// @vitest-environment node
// ============================================================
// Price list unit tests — CSV format, file name, and routes
// ============================================================

import { describe, expect, it } from 'vitest'
import type { PricingRow } from './billing-core'
import { isPriceListPath, isPriceListRoute, PRICE_LIST_ROBOTS_TXT, priceListCsv, priceListFileName, zagrebTime, } from './price-list'

const HEADER =
  'NAZIV USLUGE;MALOPRODAJNA CIJENA (EUR);POSEBNI OBLIK PRODAJE;BAZNA CIJENA (EUR)'

function plan(overrides: Partial<PricingRow> = {}): PricingRow {
  return {
    id: 'pack-a',
    kind: 'pack',
    label: 'Small',
    description: null,
    unit: null,
    amount: 300,
    currency: 'eur',
    credits: 7,
    stripePriceId: 'price_test_a',
    badge: null,
    sortOrder: 1,
    entitlementDays: null,
    customAmount: 0,
    perks: null,
    referenceAmount: 300,
    referenceDate: '2026-09-10',
    ...overrides,
  }
}

describe('priceListCsv', () => {
  it('writes the prescribed header, semicolon separator, decimal comma, special sale flag and base price', () => {
    const csv = priceListCsv([
      plan(),
      plan({
        id: 'sup-a',
        kind: 'donation',
        label: 'Bell',
        amount: 750,
        credits: null,
        entitlementDays: 30,
        referenceAmount: 700,
        sortOrder: 2,
      }),
    ])

    expect(csv).toBe(
      [
        HEADER,
        'Small (7 credits);3,00;NE;3,00',
        'Bell (30 days);7,50;NE;7,00',
        '',
      ].join('\r\n'),
    )
  })

  it('writes DA when a price is a special sale and keeps the base price unchanged', () => {
    const csv = priceListCsv([
      plan({ amount: 250, referenceAmount: 300, specialSale: true }),
    ])

    expect(csv.trimEnd().split('\r\n')).toEqual([
      HEADER,
      'Small (7 credits);2,50;DA;3,00',
    ])
  })

  it('quotes semicolons and double quotes, and leaves commas unquoted', () => {
    const csv = priceListCsv([
      plan({ label: 'Small, starter' }),
      plan({ id: 'pack-b', label: 'Pack "A"; extra', credits: 20 }),
    ])

    expect(csv.trimEnd().split('\r\n')).toEqual([
      HEADER,
      'Small, starter (7 credits);3,00;NE;3,00',
      '"Pack ""A""; extra (20 credits)";3,00;NE;3,00',
    ])
  })

  it('includes only fixed-price packs and supporter tiers wired to Stripe', () => {
    const csv = priceListCsv([
      plan({ id: 'tier-1', kind: 'tier', label: 'Cloud GPU', amount: 100 }),
      plan({ id: 'soon', amount: null }),
      plan({ id: 'unwired', stripePriceId: null }),
      plan({ id: 'custom', kind: 'donation', customAmount: 1, amount: null }),
      plan({ id: 'pack-ok', label: 'Starter', amount: 500, credits: 10 }),
    ])

    expect(csv.trimEnd().split('\r\n')).toEqual([
      HEADER,
      'Starter (10 credits);5,00;NE;3,00',
    ])
  })
})

describe('priceListFileName', () => {
  it('joins registry number, webshop, address, WEB1, USLUGE, number and Zagreb timestamp', () => {
    expect(
      priceListFileName(
        {
          registryNumber: '00000000',
          address: 'Test Street 1 10000 Test City',
        },
        1,
        new Date('2026-12-26T10:00:00.000Z'),
      ),
    ).toBe(
      '00000000_webshop_Test Street 1 10000 Test City_WEB1_USLUGE_1_20261226_1100.csv',
    )
  })

  it('starts at webshop when SELLER_REGISTRY_NUMBER is absent or blank', () => {
    for (const registryNumber of [undefined, '', '   ']) {
      expect(
        priceListFileName(
          { registryNumber, address: 'Test Street 1 10000 Test City' },
          3,
          new Date('2026-12-26T10:00:00.000Z'),
        ),
      ).toBe(
        'webshop_Test Street 1 10000 Test City_WEB1_USLUGE_3_20261226_1100.csv',
      )
    }
  })

  it('falls back to mercurypitch.com without an address and uses Zagreb summer time', () => {
    expect(
      priceListFileName(
        { registryNumber: ' 00000000\n', address: undefined },
        12,
        new Date('2026-07-01T07:05:00.000Z'),
      ),
    ).toBe('00000000_webshop_mercurypitch.com_WEB1_USLUGE_12_20260701_0905.csv')
  })

  it('cleans separators out of the address', () => {
    expect(
      priceListFileName(
        { registryNumber: '00000000', address: 'Test_Street/1 "A"\n10000' },
        2,
        new Date('2027-01-14T23:30:00.000Z'),
      ),
    ).toBe(
      '00000000_webshop_Test Street 1 A 10000_WEB1_USLUGE_2_20270115_0030.csv',
    )
  })
})

describe('zagrebTime and routes', () => {
  it('formats Zagreb date and 24-hour time across midnight', () => {
    expect(zagrebTime(new Date('2027-01-14T23:30:00.000Z'))).toEqual({
      day: '2027-01-15',
      time: '00:30',
    })
  })

  it('matches only the current and archived price list routes', () => {
    expect(isPriceListRoute('price-list.csv')).toBe(true)
    expect(isPriceListRoute('price-lists/list.csv')).toBe(true)
    expect(isPriceListRoute('pricing')).toBe(false)
    expect(isPriceListPath('/api/billing/price-list.csv')).toBe(true)
    expect(isPriceListPath('/api/billing/price-lists/list.csv')).toBe(true)
    expect(isPriceListPath('/api/billing/pricing')).toBe(false)
  })

  it('publishes a robots.txt allowing only the price list paths', () => {
    expect(PRICE_LIST_ROBOTS_TXT).toBe(
      [
        'User-agent: *',
        'Allow: /api/billing/price-list.csv',
        'Allow: /api/billing/price-lists/',
        'Disallow: /',
        '',
      ].join('\n'),
    )
  })
})
