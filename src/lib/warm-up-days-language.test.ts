// ============================================================
// The week's dots in words, in another language
// ============================================================
//
// A translator writes the sentence and "today" (warm-up-days.messages.ts).
// The names of the days and the list are the formatter's, so both read as
// the language writes them, on a phone set to any region.

import { describe, expect, it } from 'vitest'
import { registerCatalog } from './i18n/copy'
import type { Locale } from './i18n/locale'
import { withLocale } from './i18n/testing'
import { weekDots, weekSaid } from './warm-up-days'

/** Monday, Wednesday and the Thursday it is. */
const WEEK = weekDots(['2026-09-28', '2026-09-30', '2026-10-01'], '2026-10-01')!

const saidIn = (locale: Locale): string =>
  withLocale(locale, () => weekSaid(WEEK))

describe('the week in words', () => {
  it.each([
    ['es', 'lunes, miércoles y'],
    ['de', 'Montag, Mittwoch und'],
    ['hr', 'ponedjeljak, srijeda i'],
  ] as const)('names its days and joins them as %s does', (locale, days) => {
    // Without a catalog the two messages are English, the days are not.
    expect(saidIn(locale)).toBe(`Warmed up this week: ${days} today`)

    registerCatalog(`i18n:warm-up-days.${locale}`, {
      week: '<{days}>',
      today: 'NOW',
    })

    expect(saidIn(locale)).toBe(`<${days} NOW>`)
  })

  it('is in the layer whole, and the days as the machine names them', () => {
    expect(saidIn('en-XA')).toMatch(/^⟦[^a-z]+: Monday, Wednesday,? .+⟧$/u)
  })
})
