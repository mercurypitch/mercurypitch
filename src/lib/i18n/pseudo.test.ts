// ============================================================
// The pseudo-language: English made longer and marked, to find what is missed
// ============================================================

import { describe, expect, it } from 'vitest'
import { PSEUDO_LANGUAGE, pseudoLocalize, pseudoNumber } from './pseudo'

const SAMPLES = [
  'OK',
  'Settings',
  'Holding your rung',
  'On course to move up to {rung}',
  '{place} of {size} this week, {points}',
  'The highest rung there is for now: hold it.',
]

describe('pseudoLocalize', () => {
  it('accents every letter and pads the text by about a third', () => {
    expect(pseudoLocalize('Settings')).toBe('⟦Ŝéţţîñĝš···⟧')
  })

  it('wraps the text in brackets, so a cut-off string shows', () => {
    for (const sample of SAMPLES) {
      const shown = pseudoLocalize(sample)

      expect(shown.startsWith('⟦')).toBe(true)
      expect(shown.endsWith('⟧')).toBe(true)
    }
  })

  it('grows every string by at least 35%', () => {
    for (const sample of SAMPLES) {
      expect(pseudoLocalize(sample).length).toBeGreaterThanOrEqual(
        sample.length * 1.35,
      )
    }
  })

  it('pads even the shortest label by two characters', () => {
    expect(pseudoLocalize('OK')).toBe('⟦ÖĶ··⟧')
  })

  it('keeps every placeholder as it was written', () => {
    expect(pseudoLocalize('On course to move up to {rung}')).toContain('{rung}')
    expect(
      pseudoLocalize('{place} of {size} this week, {points}').match(
        /\{\w+\}/gu,
      ),
    ).toEqual(['{place}', '{size}', '{points}'])
  })

  it('leaves no plain letter outside a placeholder', () => {
    const shown = pseudoLocalize('{place} of {size} this week, {points}')

    expect(shown.replace(/\{\w+\}/gu, '')).not.toMatch(/[A-Za-z]/u)
  })

  it('leaves digits and punctuation alone', () => {
    expect(pseudoLocalize('Top 3: 120!')).toContain('3: 120!')
  })

  it('writes the numbers of a message in marks no code types', () => {
    expect(pseudoLocalize('4.5 of 1,200: 100%')).toContain('4٫5 öƒ 1٬200: 100٪')
    // Four digits stay together, as Spanish keeps them.
    expect(pseudoLocalize('9000 of 10000')).toContain('9000 öƒ 10٬000')
  })

  it('writes the sign after a placeholder, and leaves what fills it', () => {
    expect(pseudoLocalize('{pct}% of {total}')).toContain('{pct}٪ öƒ {total}')
  })

  it('leaves a full stop and a comma between words', () => {
    expect(pseudoLocalize('3. Go, 4')).toContain('3. Ĝö, 4')
  })

  it('breaks long padding into groups a line can wrap at', () => {
    const shown = pseudoLocalize('The highest rung there is for now: hold it.')

    expect(shown).not.toMatch(/·{6}/u)
    expect(shown).not.toMatch(/ ⟧$/u)
  })

  it('shows nothing for an empty string', () => {
    expect(pseudoLocalize('')).toBe('')
  })
})

describe('pseudoNumber', () => {
  it('puts a number together again with the same marks', () => {
    const percent = new Intl.NumberFormat('en', {
      style: 'percent',
      minimumFractionDigits: 1,
    })
    expect(pseudoNumber(percent.formatToParts(-12.345))).toBe('-1٬234٫5٪')
  })
})

describe('PSEUDO_LANGUAGE', () => {
  it('shows text as pseudoLocalize does, under the marker a bundle check finds', () => {
    expect([PSEUDO_LANGUAGE.marker, PSEUDO_LANGUAGE.localize('OK')]).toEqual([
      'i18n:pseudo',
      '⟦ÖĶ··⟧',
    ])
  })
})
