// ============================================================
// The time left, through its messages: wired, and the same English
// ============================================================
//
// duration-words.test.ts holds the English, and stays as it was. These cases
// cover what it cannot: that every branch reads its message, shown here in
// the pseudo-language, and the lengths of time it does not reach, a count in
// the thousands and a time with no end among them.

import { describe, expect, it } from 'vitest'
import { withLocale } from '@/lib/i18n/testing'
import { durationInWords } from './duration-words'

const HOUR = 3_600_000
const DAY = 24 * HOUR

describe('the time left, through its messages', () => {
  it('reads every branch from the messages, as the pseudo-language shows', () => {
    const shown = withLocale('en-XA', () =>
      [3 * DAY, 30 * HOUR, 5 * HOUR, HOUR, 20 * 60_000].map(durationInWords),
    )

    expect(shown).toEqual([
      '⟦3 ďàýš···⟧',
      '⟦à ďàý··⟧',
      '⟦5 ĥöûŕš····⟧',
      '⟦àñ ĥöûŕ···⟧',
      '⟦ļéšš ţĥàñ àñ ĥöûŕ····· ·⟧',
    ])
  })

  it('goes back to English once the pseudo-language is put away', () => {
    withLocale('en-XA', () => durationInWords(3 * DAY))

    expect(durationInWords(3 * DAY)).toBe('3 days')
  })

  it('prints a long wait in plain digits, as it always has', () => {
    expect(durationInWords(999 * DAY)).toBe('999 days')
    expect(durationInWords(1000 * DAY)).toBe('1000 days')
    expect(durationInWords(12_345 * DAY)).toBe('12345 days')
  })

  it('says the same at each edge between two wordings', () => {
    expect(durationInWords(36 * HOUR)).toBe('2 days')
    expect(durationInWords(35 * HOUR)).toBe('a day')
    expect(durationInWords(24 * HOUR)).toBe('a day')
    expect(durationInWords(23 * HOUR)).toBe('23 hours')
    expect(durationInWords(2 * HOUR)).toBe('2 hours')
    expect(durationInWords(HOUR)).toBe('an hour')
    expect(durationInWords(0)).toBe('less than an hour')
  })

  it('says the same for a time that is past, unread or without end', () => {
    expect(durationInWords(-3 * DAY)).toBe('less than an hour')
    expect(durationInWords(Number.NaN)).toBe('less than an hour')
    expect(durationInWords(Number.POSITIVE_INFINITY)).toBe('Infinity days')
  })
})
