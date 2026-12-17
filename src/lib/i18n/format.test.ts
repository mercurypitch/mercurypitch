// ============================================================
// Formatting: numbers, dates, units and lists in the app language
// ============================================================

import { createMemo, createRoot } from 'solid-js'
import { describe, expect, it } from 'vitest'
import { formatDate, formatList, formatNumber, formatPercent, formatUnit, } from './format'
import { setAppLocale } from './locale'
import { withLocale } from './testing'

const MID_DECEMBER = Date.UTC(2026, 11, 15, 12)
const DAY_AND_MONTH = {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
} as const

describe('formatNumber', () => {
  it('groups thousands the English way in English', () => {
    expect(formatNumber(1234567.5)).toBe('1,234,567.5')
  })

  it('groups thousands the German way in German', () => {
    expect(withLocale('de', () => formatNumber(1234567.5))).toBe('1.234.567,5')
  })

  it('takes the options Intl takes', () => {
    expect(formatNumber(0.5, { minimumFractionDigits: 2 })).toBe('0.50')
  })

  it('formats the pseudo-language as English', () => {
    expect(withLocale('en-XA', () => formatNumber(1234.5))).toBe('1,234.5')
  })

  it('follows the language inside a memo', () => {
    const root = createRoot((dispose) => {
      const shown = createMemo(() => formatNumber(1234.5))
      return { shown, dispose }
    })
    expect(root.shown()).toBe('1,234.5')

    setAppLocale('de')

    expect(root.shown()).toBe('1.234,5')
    root.dispose()
  })
})

describe('formatPercent', () => {
  it('reads a share of one as a percentage', () => {
    expect(formatPercent(0.456)).toBe('46%')
  })

  it('spaces the sign as German does', () => {
    expect(withLocale('de', () => formatPercent(0.456))).toBe('46\u00a0%')
  })
})

describe('formatDate', () => {
  it('writes a day and month in English', () => {
    expect(formatDate(MID_DECEMBER, DAY_AND_MONTH)).toBe('Dec 15')
  })

  it('writes the same day in Spanish', () => {
    expect(
      withLocale('es', () => formatDate(MID_DECEMBER, DAY_AND_MONTH)),
    ).toBe('15 dic')
  })

  it('takes a Date as well as a timestamp', () => {
    expect(formatDate(new Date(MID_DECEMBER), DAY_AND_MONTH)).toBe('Dec 15')
  })
})

describe('formatUnit', () => {
  it('writes a unit in words when asked for the long form', () => {
    expect(formatUnit(3, 'hour', { unitDisplay: 'long' })).toBe('3 hours')
  })

  it('writes the same unit in German', () => {
    expect(
      withLocale('de', () => formatUnit(3, 'hour', { unitDisplay: 'long' })),
    ).toBe('3 Stunden')
  })

  it('abbreviates by default, as Intl does', () => {
    expect(formatUnit(5, 'minute')).toBe('5 min')
  })
})

describe('formatList', () => {
  it('joins a list with the English "and"', () => {
    expect(formatList(['Do', 'Re', 'Mi'])).toBe('Do, Re, and Mi')
  })

  it('joins the same list the Spanish way', () => {
    expect(withLocale('es', () => formatList(['Do', 'Re', 'Mi']))).toBe(
      'Do, Re y Mi',
    )
  })

  it('joins alternatives with "or" when asked', () => {
    expect(formatList(['Do', 'Re'], { type: 'disjunction' })).toBe('Do or Re')
  })
})
