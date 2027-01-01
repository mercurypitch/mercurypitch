// ============================================================
// A price, and the dated one beside it, as each language writes them
// ============================================================
//
// A page in English writes a price as the visitor's own browser does
// (src/tests/billing-service.test.ts, offer-english.test.tsx). One in another
// language writes it as that language does, whatever the browser is set to,
// with the day it is dated by.
//
// The dated price is there for Croatia, whose Ministry of the Economy
// recommends the wording "Cijena na 10.09.2026.: 5,00 €". A Croatian
// translation has to be able to say just that, so it is tried here.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { browserIn } from '@/tests/helpers/browser-in'
import { registerCatalog } from './i18n/copy'
import { resetLocaleForTests, withLocale } from './i18n/testing'
import { formatPrice, referencePriceLine } from './price-format'

const DATED = {
  currency: 'eur',
  reference: { amount: 500, date: '2026-09-10' },
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  resetLocaleForTests()
})

describe('a price in another language', () => {
  it.each([
    ['es', '5,00\u00a0€', '1234,50\u00a0€', '12.345,60\u00a0€'],
    ['de', '5,00\u00a0€', '1234,50\u00a0€', '12.345,60\u00a0€'],
    ['fr', '5,00\u00a0€', '1234,50\u00a0€', '12\u00a0345,60\u00a0€'],
    ['it', '5,00\u00a0€', '1234,50\u00a0€', '12.345,60\u00a0€'],
    ['hr', '5,00\u00a0€', '1234,50\u00a0€', '12\u00a0345,60\u00a0€'],
  ] as const)('is written as %s writes it', (locale, small, more, most) => {
    const said = withLocale(locale, () =>
      [500, 123450, 1234560].map((minor) => formatPrice(minor, 'eur')),
    )

    expect(said).toEqual([small, more, most])
  })

  it('goes by the page, and not by the browser', () => {
    browserIn('de')

    expect(withLocale('fr', () => formatPrice(1234560, 'eur'))).toBe(
      '12\u00a0345,60\u00a0€',
    )
    // Where the page is in English, the browser has it.
    expect(formatPrice(1234560, 'eur')).toBe('12.345,60\u00a0€')
  })

  it('in a currency nobody knows has its figure and its name', () => {
    expect(formatPrice(550, 'credit')).toBe('5.50 CREDIT')
    expect(withLocale('es', () => formatPrice(550, 'credit'))).toBe(
      '5,50 CREDIT',
    )
  })
})

describe('the price of a named day', () => {
  it.each([
    ['es', '10 de septiembre de 2026'],
    ['de', '10.\u00a0September 2026'],
    ['fr', '10\u00a0septembre 2026'],
    ['it', '10\u00a0settembre 2026'],
    // In figures: see the top of this file.
    ['hr', '10.09.2026.'],
  ] as const)('has the day as %s writes it', (locale, day) => {
    registerCatalog(`i18n:price-format.${locale}`, {
      free: 'FREE',
      soon: 'SOON',
      priceOn: '<{day}|{price}>',
    })

    const line = withLocale(locale, () => referencePriceLine(DATED))

    expect(line).toBe(`<${day}|5,00\u00a0€>`)
  })

  it('has that day, wherever it is read', () => {
    // In Los Angeles it is the evening before when the day begins in UTC.
    vi.stubEnv('TZ', 'America/Los_Angeles')

    expect(new Date(DATED.reference.date).getDate()).toBe(9)
    expect(referencePriceLine(DATED)).toMatch(/^Price on 10 September 2026: /)
  })

  it('can be said as the Croatian ministry words it', () => {
    registerCatalog('i18n:price-format.hr', {
      free: 'FREE',
      soon: 'SOON',
      priceOn: 'Cijena na {day}: {price}',
    })

    const line = withLocale('hr', () => referencePriceLine(DATED))

    expect(line).toBe('Cijena na 10.09.2026.: 5,00\u00a0€')
  })
})
