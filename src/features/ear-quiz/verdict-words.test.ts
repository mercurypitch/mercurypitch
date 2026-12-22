import { describe, expect, it } from 'vitest'
import type { QuizQuestion } from '@/lib/ear/quiz-questions'
import { verdictWords } from './verdict-words'

const tones = (cents: number, first: boolean): QuizQuestion => ({
  round: 'tones',
  cents,
  midis: first ? [60 + cents / 100, 60] : [60, 60 + cents / 100],
})

describe('the verdict', () => {
  it('names the answer whether it was given or not', () => {
    expect(verdictWords(tones(12, false), true).answer).toBe('Yes, the second.')
    expect(verdictWords(tones(12, true), false).answer).toBe(
      'It was the first.',
    )
  })

  it('sets every gap the round can ask against a piano step, and calls it about', () => {
    const by = (cents: number): string =>
      verdictWords(tones(cents, true), true).by
    expect(by(200)).toBe('By about two piano steps.')
    expect(by(130)).toBe('By about one piano step.')
    expect(by(40)).toBe('By about 1/3 of a piano step.')
    expect(by(12.5)).toBe('By about 1/8 of a piano step.')
    for (let cents = 1; cents <= 200; cents++)
      expect(by(cents)).toMatch(/^By about .+ piano steps?\.$/u)
  })

  it('says what a piano step is when asked to, of a gap that is one', () => {
    const told = (cents: number): string =>
      verdictWords(tones(cents, true), true, true).by
    expect(told(100)).toBe('By one piano step: one key to the next.')
    expect(told(130)).toBe('By about one piano step.')
  })

  it('says how far a click was off, and which way', () => {
    const click = (shiftMs: number) =>
      verdictWords(
        {
          round: 'clicks',
          pattern: { clickTimes: [], displacedIndex: 3, shiftMs },
        },
        false,
      )
    expect(click(-18.4)).toEqual({
      answer: 'It was click 4.',
      by: 'It came 18 ms early.',
    })
    expect(click(31).by).toBe('It came 31 ms late.')
  })

  it('says which note of a tune moved, and which way', () => {
    const tune = { first: [1, 3, 5], second: [1, 6, 5], changed: 1 }
    expect(verdictWords({ round: 'tune', tune, root: 60 }, true)).toEqual({
      answer: 'Yes, note 2.',
      by: 'It moved up.',
    })
  })
})
