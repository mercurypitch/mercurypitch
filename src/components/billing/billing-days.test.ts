// ============================================================
// The days of Settings › Credits, as each language writes them
// ============================================================
//
// A page in English writes a day as the visitor's own browser does, and so it
// has two stops where that browser ends a day in one (offer-english.test.tsx
// holds those as they are). One in another language writes a day as the
// language does, whatever the browser is set to, and ends a sentence in one
// stop.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { resetLocaleForTests, withLocale } from '@/lib/i18n/testing'
import { browserIn } from '@/tests/helpers/browser-in'
import { dayThatEnds, longDay, shortDay } from './billing-days'
import { SUPPORTER_BADGE } from './supporter-badge.messages'

const NOW = new Date('2026-10-15T12:00:00Z')
const CLAIMED = new Date('2026-10-09T12:00:00Z')
const A_YEAR_AGO = new Date('2025-10-09T12:00:00Z')

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  resetLocaleForTests()
})

it('the day of a purchase is the one the worker counts in, wherever it is read', () => {
  // Half an hour before midnight there, and the day after in Zagreb.
  const bought = '2026-10-09T23:30:00.000Z'
  vi.stubEnv('TZ', 'Europe/Zagreb')
  browserIn('en-US')

  expect(new Date(bought).getDate()).toBe(10)
  expect(longDay(bought)).toBe('October 9, 2026')
  expect(withLocale('es', () => longDay(bought))).toBe('9 de octubre de 2026')
})

describe('a day in another language', () => {
  it.each([
    ['es', '23 de octubre de 2026', '9 oct', '9 oct 2025'],
    ['de', '23.\u00a0Oktober 2026', '9.\u00a0Okt.', '9.\u00a0Okt. 2025'],
    ['fr', '23\u00a0octobre 2026', '9\u00a0oct.', '9\u00a0oct. 2025'],
    ['it', '23\u00a0ottobre 2026', '9\u00a0ott', '9\u00a0ott 2025'],
    ['hr', '23.\u00a0listopada 2026.', '9.\u00a0lis', '9.\u00a0lis 2025.'],
  ] as const)('is written as %s writes it', (locale, long, short, older) => {
    browserIn('en-US')

    const said = withLocale(locale, () => [
      longDay('2026-10-23'),
      shortDay(CLAIMED, NOW),
      shortDay(A_YEAR_AGO, NOW),
    ])

    expect(said).toEqual([long, short, older])
  })

  it('ends a sentence in one stop where the day has one', () => {
    const thanks = (): string =>
      SUPPORTER_BADGE.untilThanks({ day: dayThatEnds(longDay('2026-10-23')) })

    expect(withLocale('hr', thanks)).toBe(
      'until 23.\u00a0listopada 2026. Thank you.',
    )
    expect(withLocale('de', thanks)).toBe(
      'until 23.\u00a0Oktober 2026. Thank you.',
    )
  })
})
