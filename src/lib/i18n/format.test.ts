// ============================================================
// Formatting: numbers, dates, units and lists in the app language
// ============================================================

import { createMemo, createRoot } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { centSign, formatDate, formatDay, formatFixed, formatHundredths, formatList, formatNumber, formatPercent, formatPlain, formatPlainList, formatSigned, formatUnit, localizeFigures, percentSign, withSizeUnit, withUnit, } from './format'
import type { Locale } from './locale'
import { PLANNED_LOCALES, setAppLocale } from './locale'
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

  it.each([
    ['es', '12.400'],
    ['de', '12.400'],
    ['fr', '12\u00a0400'],
    ['it', '12.400'],
    ['hr', '12\u00a0400'],
  ] as const)('keeps four digits together in %s', (locale, five) => {
    const shown = withLocale(locale, () => [
      formatNumber(1240),
      formatPlain(1240),
      formatFixed(1240.5, 1),
      formatNumber(12400),
    ])
    expect(shown).toEqual(['1240', '1240', '1240,5', five])
  })

  it('parts Croatian thousands with a space, and touches no other full stop', () => {
    const shown = withLocale('hr', () => [
      formatNumber(1234567.5),
      formatNumber(-12400),
      formatUnit(12400, 'week'),
      localizeFigures('Drift 2.4 %, 10000 points'),
    ])
    expect(new Intl.NumberFormat('hr').format(1234567.5)).toBe('1.234.567,5')
    expect(shown).toEqual([
      '1\u00a0234\u00a0567,5',
      '\u221212\u00a0400',
      '12\u00a0400\u00a0tj.',
      'Drift 2,4 %, 10\u00a0000 points',
    ])
  })

  it('takes the options Intl takes', () => {
    expect(formatNumber(0.5, { minimumFractionDigits: 2 })).toBe('0.50')
  })

  it('formats the pseudo-language as English, in marks no code types', () => {
    expect(withLocale('en-XA', () => formatNumber(1234.5))).toBe('1٬234٫5')
  })

  it('follows the language inside a memo', () => {
    const root = createRoot((dispose) => {
      const shown = createMemo(() => formatNumber(1234.5))
      return { shown, dispose }
    })
    expect(root.shown()).toBe('1,234.5')

    setAppLocale('de')

    expect(root.shown()).toBe('1234,5')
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

/**
 * Every tenth and every hundredth from -1,000 to 1,000 as code comes by them
 * (a division, so 0.3 is 0.3 and not 3 * 0.1), and the numbers that write
 * themselves another way: halves a double cannot hold, the smallest, the
 * largest, and a minus zero.
 */
const GRID: readonly number[] = [
  ...Array.from({ length: 20_001 }, (_, i) => (i - 10_000) / 10),
  ...Array.from({ length: 200_001 }, (_, i) => (i - 100_000) / 100),
  ...[0.35, 1.25, 2.25, 1.005, 0.05, 0.005, 8.345, 24.35, 0.5, 1.5, 2.5],
  ...[-0, -0.04, -0.4, -0.5, 1e-7, 5e-324, 1 / 3, 2 / 3, 99.95, 999.95],
  ...[1234, 9999, 9999.9, 10_000, 12_345.67, 1e6, 123_456_789.5, 2 ** 53],
  ...[1e20, 1e21, 1.5e21, 1e300, Number.MAX_VALUE, NaN, Infinity, -Infinity],
]

/** What of the grid a helper writes unlike the code it takes over from. */
function unlike(
  locale: Locale,
  helper: (value: number) => string,
  code: (value: number) => string,
): string[] {
  return withLocale(locale, () =>
    GRID.filter((value) => helper(value) !== code(value)).map(
      (value) => `${value}: "${helper(value)}", not "${code(value)}"`,
    ),
  )
}

describe('a number code has rounded, in English', () => {
  it.each([0, 1, 2, 3])(
    'is what toFixed(%i) writes, for every number of the grid',
    (digits) => {
      expect(
        unlike(
          'en',
          (value) => formatFixed(value, digits),
          (value) => value.toFixed(digits),
        ),
      ).toEqual([])
      expect(
        unlike(
          'en',
          (value) => formatHundredths(value, digits),
          (value) => `${value.toFixed(digits)}%`,
        ),
      ).toEqual([])
    },
  )

  it('is what a template writes, for every number of the grid', () => {
    expect(unlike('en', formatPlain, (value) => `${value}`)).toEqual([])
    expect(unlike('en', formatHundredths, (value) => `${value}%`)).toEqual([])
    expect(
      unlike(
        'en',
        (value) => formatHundredths(Math.round(value)),
        (value) => `${Math.round(value)}%`,
      ),
    ).toEqual([])
  })

  it('is not what Intl writes, which is why no caller asks it', () => {
    // A half a double holds a little under, a minus zero, and a thousand.
    expect([formatFixed(0.35, 1), formatNumber(0.35, ONE_DECIMAL)]).toEqual([
      '0.3',
      '0.4',
    ])
    expect([formatHundredths(-0), formatPercent(-0)]).toEqual(['0%', '-0%'])
    expect([formatPlain(1234), formatNumber(1234)]).toEqual(['1234', '1,234'])
  })
})

/** `digits` decimals to `Intl`, no more and no fewer. */
const ONE_DECIMAL = { minimumFractionDigits: 1, maximumFractionDigits: 1 }

/** A Spanish number with its marks put back as code writes them. */
const asCode = (shown: string): string =>
  shown.replaceAll('.', '').replace(',', '.').replace('\u00a0%', '%')

describe('a number code has rounded, in Spanish', () => {
  it('has a decimal comma', () => {
    withLocale('es', () => {
      expect(formatFixed(0.9, 1)).toBe('0,9')
      expect(formatFixed(-4.25, 1)).toBe('-4,3')
      expect(formatPlain(0.5)).toBe('0,5')
    })
  })

  it('is grouped from five digits on, and not before', () => {
    withLocale('es', () => {
      expect(formatPlain(1234)).toBe('1234')
      expect(formatPlain(10_000)).toBe('10.000')
      expect(formatFixed(12_345.67, 1)).toBe('12.345,7')
    })
  })

  it('keeps a no-break space before the percent sign', () => {
    withLocale('es', () => {
      expect(formatHundredths(45)).toBe('45\u00a0%')
      expect(formatHundredths(2.4, 1)).toBe('2,4\u00a0%')
      expect(percentSign()).toBe('\u00a0%')
    })
  })

  it('has the digits of the code, for every number of the grid', () => {
    const plain = (value: number) => Math.abs(value) < 1e15
    const found = withLocale('es', () =>
      GRID.filter(plain).filter(
        (value) =>
          asCode(formatFixed(value, 1)) !== value.toFixed(1) ||
          asCode(formatHundredths(value, 2)) !== `${value.toFixed(2)}%`,
      ),
    )
    expect(found).toEqual([])
  })
})

describe('a number code has rounded, in the other languages', () => {
  it.each([
    ['de', '10.000', '0,9', '45\u00a0%'],
    ['fr', '10\u00a0000', '0,9', '45\u00a0%'],
    ['it', '10.000', '0,9', '45%'],
    ['hr', '10\u00a0000', '0,9', '45\u00a0%'],
    ['en-XA', '10٬000', '0٫9', '45٪'],
  ] as const)('has the marks of %s', (locale, ...written) => {
    const shown = withLocale(locale, () => [
      formatPlain(10_000),
      formatFixed(0.9, 1),
      formatHundredths(45),
    ])
    expect(shown).toEqual(written)
  })
})

describe('the characters of our fonts', () => {
  // Intl's own words for the same number, so the test fails to matter the
  // day a runtime stops writing the space the fonts do not have.
  it('is why a French number is not quite what Intl writes', () => {
    expect(new Intl.NumberFormat('fr').format(12400)).toBe('12\u202f400')
    expect(withLocale('fr', () => formatNumber(12400))).toBe('12\u00a0400')
    expect(withLocale('fr', () => formatUnit(12, 'second'))).toBe('12\u00a0s')
  })

  it.each(PLANNED_LOCALES)('are all that %s writes', (locale) => {
    const units = ['second', 'minute', 'hour', 'day', 'week'] as const
    const shown = withLocale(locale, () => [
      ...[1240, 12400, 1234567.5, -3.2].map((n) => formatNumber(n)),
      ...units.map((unit) => formatUnit(12, unit)),
      formatPercent(0.456),
      formatDate(MID_DECEMBER, { dateStyle: 'full', timeStyle: 'short' }),
      formatDay(MID_DECEMBER),
    ])
    expect(shown.filter((text) => text.includes('\u202f'))).toEqual([])
  })
})

describe('formatSigned', () => {
  it('has a plus, or the minus sign, and neither for nothing', () => {
    expect([2, -12, 0, -0].map((by) => formatSigned(by))).toEqual([
      '+2',
      '\u221212',
      '0',
      '0',
    ])
  })

  it('has the digits it is asked for, and no sign where they are all zero', () => {
    const shown = [3.04, -3.06, 0.04, -0.04].map((by) => formatSigned(by, 1))

    expect(shown).toEqual(['+3.0', '\u22123.1', '0.0', '0.0'])
  })

  it.each(PLANNED_LOCALES)('writes the same minus sign in %s', (locale) => {
    const shown = withLocale(locale, () => formatSigned(-3.5))

    expect(shown).toBe(locale === 'en' ? '\u22123.5' : '\u22123,5')
  })
})

describe('a figure and its unit', () => {
  it('stand together on a line, and a figure without one stays as it is', () => {
    expect(withUnit('48', 'kHz')).toBe('48\u00a0kHz')
    expect(withUnit('1012', '')).toBe('1012')
  })

  it('leave the percent sign at the figure in Italian, also before a word', () => {
    const drift = () => [withUnit('6,2', '%'), withUnit('6,2', '% di deriva')]

    expect(withLocale('it', drift)).toEqual(['6,2%', '6,2% di deriva'])
    for (const locale of ['en', 'es', 'de', 'fr', 'hr'] as const) {
      expect(withLocale(locale, drift)[0]).toBe('6,2\u00a0%')
    }
  })

  it('have the space before the cents that every language but English sets', () => {
    const cents = PLANNED_LOCALES.map((locale) => withLocale(locale, centSign))

    expect(cents).toEqual(
      PLANNED_LOCALES.map((locale) => (locale === 'en' ? '¢' : '\u00a0¢')),
    )
  })

  it('count a size in megabytes, in French in octets', () => {
    const sizes = () => [
      withSizeUnit('900', 'B'),
      withSizeUnit('12', 'KB'),
      withSizeUnit(formatFixed(14.3, 1), 'MB'),
      withSizeUnit('2', 'GB'),
      withSizeUnit('8', 'MB/s'),
    ]

    expect(withLocale('de', sizes)).toEqual([
      '900\u00a0B',
      '12\u00a0KB',
      '14,3\u00a0MB',
      '2\u00a0GB',
      '8\u00a0MB/s',
    ])
    expect(withLocale('fr', sizes)).toEqual([
      '900\u00a0o',
      '12\u00a0ko',
      '14,3\u00a0Mo',
      '2\u00a0Go',
      '8\u00a0Mo/s',
    ])
  })

  it('write the kilo of a size small in Croatian', () => {
    const sizes = () => [withSizeUnit('325', 'KB'), withSizeUnit('14,3', 'MB')]
    expect(withLocale('hr', sizes)).toEqual(['325\u00a0kB', '14,3\u00a0MB'])
  })
})

describe('localizeFigures', () => {
  const KEPT = 'Hairline 9.4 ¢, Drift 2.4 %, 10000 points'

  it('leaves a kept text as it was written, in English', () => {
    expect(localizeFigures(KEPT)).toBe(KEPT)
  })

  it('changes the marks of its figures and nothing else', () => {
    expect(withLocale('es', () => localizeFigures(KEPT))).toBe(
      'Hairline 9,4 ¢, Drift 2,4 %, 10.000 points',
    )
  })

  it('leaves the zeros a figure opens with', () => {
    expect(withLocale('es', () => localizeFigures('007'))).toBe('007')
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

  it('counts the first of a month in French, and no other day', () => {
    const first = new Date(2026, 1, 1, 12)
    const shown = withLocale('fr', () => [
      formatDay(first),
      formatDay(new Date(2026, 1, 2, 12)),
      formatDay(new Date(2026, 1, 21, 12)),
      formatDate(first, { day: 'numeric', month: 'short' }),
      formatDate(first, { weekday: 'long', day: 'numeric', month: 'long' }),
    ])
    expect(shown).toEqual([
      '1er\u00a0février 2026',
      '2\u00a0février 2026',
      '21\u00a0février 2026',
      '1er\u00a0févr.',
      'dimanche 1er\u00a0février',
    ])
  })

  it('counts it in Italian too, with the sign of a masculine number', () => {
    const first = new Date(2026, 1, 1, 12)
    const shown = withLocale('it', () => [
      formatDay(first),
      formatDay(new Date(2026, 1, 2, 12)),
      formatDate(first, { day: 'numeric', month: 'short' }),
      formatDate(first, { weekday: 'long', day: 'numeric', month: 'long' }),
    ])
    expect(shown).toEqual([
      '1\u00ba\u00a0febbraio 2026',
      '2\u00a0febbraio 2026',
      '1\u00ba\u00a0feb',
      'domenica 1\u00ba\u00a0febbraio',
    ])
  })

  it.each(['fr', 'it'] as const)(
    'leaves a first in figures, and a day alone, as they are in %s',
    (locale) => {
      const first = new Date(2026, 1, 1, 12)
      const shown = withLocale(locale, () => [
        formatDate(first),
        formatDate(first, {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        }),
        formatDate(first, { day: 'numeric' }),
      ])
      expect(shown.slice(1)).toEqual(['01/02/2026', '1'])
      expect(shown[0]).not.toMatch(/er|\u00ba/u)
    },
  )

  it('counts it nowhere else', () => {
    const first = new Date(2026, 1, 1, 12)
    expect(formatDay(first)).toBe('1 February 2026')
    expect(withLocale('es', () => formatDay(first))).toBe(
      '1 de febrero de 2026',
    )
    expect(withLocale('de', () => formatDay(first))).toBe(
      '1.\u00a0Februar 2026',
    )
  })

  it('keeps a day with a full stop and its month on one line', () => {
    const german = withLocale('de', () => [
      formatDay(day),
      formatDate(day, { day: 'numeric', month: 'short' }),
      formatDate(day, { weekday: 'long', day: 'numeric', month: 'long' }),
    ])
    expect(german).toEqual([
      '21.\u00a0September 2026',
      '21.\u00a0Sept.',
      'Montag, 21.\u00a0September',
    ])
    expect(withLocale('hr', () => formatDay(day))).toBe('21.\u00a0rujna 2026.')
    // In figures there is no space, and other days have no full stop.
    expect(withLocale('de', () => formatDate(day))).toBe('21.9.2026')
    expect(withLocale('es', () => formatDay(day))).not.toContain('\u00a0')
  })

  it('keeps a French day and its month on one line, as printers do', () => {
    const time = { hour: '2-digit', minute: '2-digit' } as const
    const shown = withLocale('fr', () => [
      formatDate(day, { day: 'numeric', month: 'short', year: 'numeric' }),
      formatDate(day, { weekday: 'long', day: 'numeric', month: 'long' }),
      formatDate(day, { day: 'numeric', month: 'long', ...time }),
      // No month in words beside the day, so no space to keep.
      formatDate(day, { month: 'long', year: 'numeric' }),
      formatDate(day, { weekday: 'long', day: 'numeric' }),
      formatDate(day, { day: 'numeric', ...time }),
    ])
    expect(shown).toEqual([
      '21\u00a0sept. 2026',
      'lundi 21\u00a0septembre',
      '21\u00a0septembre à 12:00',
      'septembre 2026',
      'lundi 21',
      '21 12:00',
    ])
  })

  it('leaves out the year when asked', () => {
    const options = { day: 'numeric', month: 'long' } as const
    expect(formatDay(day, options)).toBe('21 September')
    expect(withLocale('es', () => formatDay(day, options))).toBe(
      '21 de septiembre',
    )
  })
})

describe('the age of the device', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('keeps no four digits apart in Italian, whose older data group them', async () => {
    // Up to CLDR 45 Italian grouped as German does to this day.
    const { NumberFormat } = Intl
    vi.resetModules()
    vi.spyOn(Intl, 'NumberFormat').mockImplementation(function (tag, options) {
      return new NumberFormat(tag === 'it' ? 'de' : tag, options)
    } as typeof Intl.NumberFormat)
    const format = await import('./format')
    const locale = await import('./locale')
    locale.setAppLocale('it')

    expect(new Intl.NumberFormat('it').format(1240)).toBe('1.240')
    expect(format.formatNumber(1240)).toBe('1240')
    expect(format.formatNumber(12400)).toBe('12.400')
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

  it('leaves the comma out of a plain list on every English device', async () => {
    const american = await onDevice('en-US')
    expect(american.formatList(['Do', 'Re', 'Mi'])).toBe('Do, Re, and Mi')
    expect(american.formatPlainList(['Do', 'Re', 'Mi'])).toBe('Do, Re and Mi')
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
    expect(formatUnit(3, 'hour', { unitDisplay: 'long' })).toBe('3\u00a0hours')
  })

  it('writes the same unit in German', () => {
    expect(
      withLocale('de', () => formatUnit(3, 'hour', { unitDisplay: 'long' })),
    ).toBe('3\u00a0Stunden')
  })

  it("writes German's signs, which end in no full stop", () => {
    const shown = withLocale('de', () => [
      formatUnit(12, 'second'),
      formatUnit(3, 'minute', { useGrouping: false }),
      formatUnit(1.5, 'hour'),
    ])
    expect(shown).toEqual(['12\u00a0s', '3\u00a0min', '1,5\u00a0h'])
  })

  it('abbreviates by default, as Intl does', () => {
    expect(formatUnit(5, 'minute')).toBe('5\u00a0min')
  })

  it.each(PLANNED_LOCALES)('ends no line between the two in %s', (locale) => {
    const shown = withLocale(locale, () => [
      formatUnit(12, 'second'),
      formatUnit(12400, 'day'),
      formatUnit(1.5, 'hour', { unitDisplay: 'long' }),
    ])
    expect(shown.filter((text) => text.includes(' '))).toEqual([])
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

describe('formatPlainList', () => {
  it('has no comma before the English "and"', () => {
    expect(formatPlainList(['Do', 'Re', 'Mi'])).toBe('Do, Re and Mi')
    expect(formatPlainList(['Do', 'Re'])).toBe('Do and Re')
    expect(formatPlainList(['Do'])).toBe('Do')
  })

  it('is the list of every other language', () => {
    const lists = PLANNED_LOCALES.filter((locale) => locale !== 'en').map(
      (locale) =>
        withLocale(locale, () => [
          formatPlainList(['Do', 'Re', 'Mi']),
          formatList(['Do', 'Re', 'Mi']),
        ]),
    )
    expect(lists.length).toBeGreaterThan(0)
    for (const [plain, usual] of lists) expect(plain).toBe(usual)
  })
})
