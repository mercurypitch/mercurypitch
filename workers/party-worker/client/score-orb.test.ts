import { describe, expect, it } from 'vitest'
import { orbDisplay, waveHigh } from './score-orb'

/** Where the glass ends, and the liquid of a score begins, from the bottom, in
 * hundredths. */
const TOP = 100
const levelOf = (score: number): number => 6 + 0.9 * score

describe('the orb', () => {
  it('is only full after all the notes', () => {
    for (let score = 0; score < 100; score += 1)
      expect(levelOf(score) + waveHigh(score), `${score}`).toBeLessThan(TOP - 1)
    expect(levelOf(100) + waveHigh(100)).toBeGreaterThan(TOP)
  })

  it('has as high a wave as ever while there is room for it', () => {
    expect([0, 30, 60].map(waveHigh)).toEqual([13, 13, 13])
    expect(waveHigh(94)).toBeLessThan(7)
    expect(waveHigh(99)).toBeGreaterThan(2)
  })

  it('shows Not scored and the reason without a number, and still shows a real 0%', () => {
    expect(orbDisplay(null, 'original')).toEqual({
      target: 50,
      gold: false,
      extraClass: ' is-unscored',
      value: 'Not scored',
      unit: 'The original singer was on',
    })
    expect(orbDisplay(null, 'few')).toEqual({
      target: 50,
      gold: false,
      extraClass: ' is-unscored',
      value: 'Not scored',
      unit: 'Too few notes to count',
    })
    expect(orbDisplay(null, 'no-vocals')).toMatchObject({
      value: 'Not scored',
      unit: 'No vocals in this song',
    })
    expect(orbDisplay(0)).toMatchObject({
      target: 0,
      gold: false,
      value: '0%',
      unit: 'of the notes',
    })
    expect(orbDisplay(94)).toMatchObject({ target: 94, gold: true })
  })
})
