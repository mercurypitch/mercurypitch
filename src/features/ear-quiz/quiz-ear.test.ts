import { describe, expect, it } from 'vitest'
import type { EarReadings } from './quiz-ear'
import { atWidest, bestRound, earFromLink, earLink, matchEars, nameEar, pianoStepOf, roundReading, trackPlace, weakestRound, } from './quiz-ear'

const EAR: EarReadings = { cents: 12, ms: 18, notes: 6 }

describe('roundReading', () => {
  it('keeps whole numbers while they are small and steps of five after', () => {
    expect(roundReading(6.6)).toBe(7)
    expect(roundReading(29.4)).toBe(29)
    expect(roundReading(37.2)).toBe(35)
    expect(roundReading(98)).toBe(100)
  })
})

describe('the ear in a link', () => {
  it('carries its units, so a number can never be read as another', () => {
    expect(earLink(EAR)).toBe('12c-18ms-6n')
  })

  it('comes back as the ear it was made from', () => {
    for (const ear of [EAR, { cents: 1, ms: 200, notes: 2 }]) {
      expect(earFromLink(earLink(ear))).toEqual(ear)
    }
  })

  it('is nothing when the link was cut, typed over or out of range', () => {
    const broken = [
      null,
      '',
      '12-18-6',
      '12c-18ms',
      '12c-18ms-6n-extra',
      '0c-18ms-6n',
      '999c-18ms-6n',
      '12c-900ms-6n',
      '12c-18ms-1n',
      '<b>c-18ms-6n',
    ]
    for (const text of broken) expect(earFromLink(text), `${text}`).toBeNull()
  })
})

describe('nameEar', () => {
  it('names the ear by the round it was best at', () => {
    expect(nameEar({ cents: 4, ms: 40, notes: 5 })).toBe('tuner')
    expect(nameEar({ cents: 30, ms: 11, notes: 5 })).toBe('drummer')
    expect(nameEar({ cents: 30, ms: 40, notes: 9 })).toBe('mockingbird')
  })

  it('calls an ear that is as good at all three a bandleader', () => {
    expect(nameEar({ cents: 11, ms: 23, notes: 6 })).toBe('bandleader')
    expect(nameEar({ cents: 1, ms: 4, notes: 9 })).toBe('bandleader')
  })

  it('does not praise an ear that found all three rounds hard', () => {
    expect(nameEar({ cents: 200, ms: 200, notes: 2 })).toBe('cat')
    expect(nameEar({ cents: 90, ms: 130, notes: 3 })).toBe('cat')
    expect(nameEar({ cents: 25, ms: 45, notes: 4 })).toBe('cat')
  })

  it('still names one good round, however hard the other two were', () => {
    expect(nameEar({ cents: 8, ms: 200, notes: 2 })).toBe('tuner')
    expect(nameEar({ cents: 200, ms: 200, notes: 6 })).toBe('mockingbird')
  })
})

describe('the rounds at either end', () => {
  it('finds the strongest, to boast of, and the weakest, to work on', () => {
    const ear = { cents: 5, ms: 60, notes: 6 }
    expect(bestRound(ear)).toBe('tones')
    expect(weakestRound(ear)).toBe('clicks')
    expect(weakestRound({ cents: 5, ms: 12, notes: 3 })).toBe('tune')
  })
})

describe('matchEars', () => {
  it('gives each round to the finer ear and the longer tune', () => {
    expect(matchEars(EAR, { cents: 9, ms: 25, notes: 5 })).toEqual({
      tones: 'them',
      clicks: 'you',
      tune: 'you',
      you: 2,
      them: 1,
      close: true,
    })
  })

  it('calls it close when one near round would have turned it, and only then', () => {
    const close = (theirs: EarReadings): boolean => matchEars(EAR, theirs).close
    // Two to one, with 12 cents against 14 among the two.
    expect(close({ cents: 14, ms: 70, notes: 7 })).toBe(true)
    // One to nothing, on 18 ms against 20.
    expect(close({ cents: 12, ms: 20, notes: 6 })).toBe(true)
    // Three to nothing is no close match, however near each round was.
    expect(close({ cents: 14, ms: 20, notes: 5 })).toBe(false)
    // Two to one, both of the two by far.
    expect(close({ cents: 4, ms: 60, notes: 9 })).toBe(false)
    // A draw is as close as it gets, and is said another way.
    expect(close(EAR)).toBe(false)
  })

  it('gives a round to nobody when both read the same', () => {
    expect(matchEars(EAR, EAR)).toEqual({
      tones: 'even',
      clicks: 'even',
      tune: 'even',
      you: 0,
      them: 0,
      close: false,
    })
  })
})

describe('trackPlace', () => {
  it('runs from easy on the left to hard on the right, in every round', () => {
    expect(trackPlace('tones', 50)).toBeLessThan(trackPlace('tones', 10))
    expect(trackPlace('clicks', 60)).toBeLessThan(trackPlace('clicks', 15))
    expect(trackPlace('tune', 4)).toBeLessThan(trackPlace('tune', 7))
  })

  it('gives halving a gap the same room wherever it happens', () => {
    const step = (from: number): number =>
      trackPlace('tones', from / 2) - trackPlace('tones', from)
    expect(step(80)).toBeCloseTo(step(10), 6)
  })

  it('has room for every reading, and holds the finest at its end', () => {
    // From the widest gap or slip asked, so a band has all of its width.
    for (const round of ['tones', 'clicks'] as const) {
      expect(trackPlace(round, 200)).toBe(0)
      expect(trackPlace(round, 195)).toBeGreaterThan(0)
    }
    expect(trackPlace('tones', 1)).toBe(1)
    expect(trackPlace('clicks', 4)).toBe(1)
    expect(trackPlace('tune', 9)).toBe(1)
  })
})

describe('what a reading is like', () => {
  it('says when an ear is past the widest gap asked, which a tune has none of', () => {
    expect(atWidest('tones', 200)).toBe(true)
    expect(atWidest('tones', 195)).toBe(false)
    expect(atWidest('clicks', 200)).toBe(true)
    expect(atWidest('tune', 9)).toBe(false)
  })

  it("counts how many of a gap make a piano's step, which is 100 cents", () => {
    expect([200, 100, 70, 50, 34, 12, 6, 1].map(pianoStepOf)).toEqual([
      'wider',
      'whole',
      'whole',
      'half',
      3,
      8,
      17,
      100,
    ])
  })
})
