// ============================================================
// Formatting: numbers, dates, units and lists in the app language
// ============================================================

import { createMemo, createRoot } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatDate, formatDay, formatList, formatNumber, formatPercent, formatUnit, } from './format'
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

describe('formatDay', () => {
  const day = new Date(2026, 8, 21, 12)

  it('puts the day before the month in English, on every device', () => {
    expect(formatDay(day)).toBe('21 September 2026')
  })

  it('writes the same day as a Spanish sentence says it', () => {
    expect(withLocale('es', () => formatDay(day))).toBe(
      '21 de septiembre de 2026',
    )
  })

  it('leaves out the year when asked', () => {
    const options = { day: 'numeric', month: 'long' } as const
    expect(formatDay(day, options)).toBe('21 September')
    expect(withLocale('es', () => formatDay(day, options))).toBe(
      '21 de septiembre',
    )
  })
})

describe('the region of the device', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  /** The layer on a device whose own `Intl` writes in `tag`. */
  async function onDevice(tag: string) {
    vi.resetModules()
    const options = new Intl.DateTimeFormat().resolvedOptions()
    vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({
      ...options,
      locale: tag,
    })
    const format = await import('./format')
    const locale = await import('./locale')
    return { ...format, setAppLocale: locale.setAppLocale }
  }

  it('is kept where the device speaks the app language', async () => {
    const british = await onDevice('en-GB')
    expect(british.formatDate(MID_DECEMBER, DAY_AND_MONTH)).toBe('15 Dec')
    expect(british.formatList(['Do', 'Re', 'Mi'])).toBe('Do, Re and Mi')
  })

  it('gives way to the app language on a device in another', async () => {
    const spanish = await onDevice('es-ES')
    expect(spanish.formatDate(MID_DECEMBER, DAY_AND_MONTH)).toBe('Dec 15')
    expect(spanish.formatList(['Do', 'Re', 'Mi'])).toBe('Do, Re, and Mi')

    spanish.setAppLocale('es')

    expect(spanish.formatDate(MID_DECEMBER, DAY_AND_MONTH)).toBe('15 dic')
    expect(spanish.formatList(['Do', 'Re', 'Mi'])).toBe('Do, Re y Mi')
  })

  it('changes no number: its messages are written with one decimal mark', async () => {
    const mexican = await onDevice('es-MX')
    mexican.setAppLocale('es')
    expect(new Intl.NumberFormat('es-MX').format(0.5)).toBe('0.5')
    expect(mexican.formatNumber(0.5)).toBe('0,5')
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
