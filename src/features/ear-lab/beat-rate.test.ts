import { describe, expect, it } from 'vitest'
import { beatWord } from '@/lib/ear/beat'
import { PSEUDO_LOCALE } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import { beatRateWord } from './beat-rate'

describe('beat-rate: how fast two tones beat, in words', () => {
  it('says a rate in English as the lessons do', () => {
    for (const rate of [0, 0.032, 0.25, 0.72, 0.95, 1, 5.12, 9.96, 12.4]) {
      expect(beatRateWord(rate)).toBe(beatWord(rate))
    }
    expect(beatRateWord(5.12)).toBe('5.1 beats a second')
  })

  it("follows the app's language, in tune as well", () => {
    for (const rate of [0, 0.72, 5.12]) {
      const said = withLocale(PSEUDO_LOCALE, () => beatRateWord(rate))
      // Brackets, and between them no plain letter and no plain mark.
      expect(said).toMatch(/^⟦[^a-z.]+⟧$/iu)
    }
  })
})
