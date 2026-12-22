import { describe, expect, it } from 'vitest'
import type { QuickReadConfig } from './quick-read'
import { answerQuickRead, chanceRight, quickReading, startQuickRead, } from './quick-read'
import { CLICKS, QUESTIONS, TONES } from './quiz-rounds'

/** The Ear Quiz's two rounds that are read this way, as it plays them. */
const ROUNDS = [
  { name: 'cents', config: TONES, questions: QUESTIONS.tones },
  { name: 'ms', config: CLICKS, questions: QUESTIONS.clicks },
] as const

/** A seeded random source (mulberry32), so a simulated ear answers the same
 *  way on every run of the suite. */
function seeded(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** One round taken by an ear whose threshold is `truth`. */
function take(
  config: QuickReadConfig,
  truth: number,
  questions: number,
  random: () => number,
) {
  let read = startQuickRead(config)
  for (let i = 0; i < questions; i++) {
    const right = random() < chanceRight(config, read.level, truth)
    read = answerQuickRead(read, right)
  }
  return quickReading(read)
}

const middleOf = (values: number[]): number =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]

describe('quick-read', () => {
  it('opens at the easy size the round starts from', () => {
    expect(startQuickRead(TONES).level).toBe(100)
  })

  it('asks a smaller size after a right answer and a bigger one after a miss', () => {
    let read = startQuickRead(TONES)
    for (let i = 0; i < 4; i++) read = answerQuickRead(read, true)
    const before = read.level
    expect(answerQuickRead(read, true).level).toBeLessThan(before)
    expect(answerQuickRead(read, false).level).toBeGreaterThan(before)
  })

  it('never more than halves or doubles the size, so no question is a cliff', () => {
    const random = seeded(3)
    for (let run = 0; run < 50; run++) {
      let read = startQuickRead(TONES)
      for (let i = 0; i < 12; i++) {
        const next = answerQuickRead(read, random() < 0.7)
        expect(next.level / read.level).toBeLessThanOrEqual(2 + 1e-9)
        expect(next.level / read.level).toBeGreaterThanOrEqual(0.5 - 1e-9)
        read = next
      }
    }
  })

  it('counts the same threshold as the staircase: the size caught 70.7% of the time', () => {
    expect(chanceRight(TONES, 12, 12)).toBeCloseTo(Math.SQRT1_2, 5)
    const four = { ...TONES, guess: 1 / 4 }
    expect(chanceRight(four, 30, 30)).toBeCloseTo(Math.SQRT1_2, 5)
  })

  it.each(ROUNDS)(
    'reads close to the truth in $name for the ears most people have',
    ({ name, config, questions }) => {
      const random = seeded(11)
      for (const share of [0.5, 1, 2]) {
        const truth = config.middle * share
        const values = Array.from(
          { length: 400 },
          () => take(config, truth, questions, random).value,
        )
        const ratio = middleOf(values) / truth
        expect(ratio, `an ear of ${truth} ${name}`).toBeGreaterThan(0.75)
        expect(ratio, `an ear of ${truth} ${name}`).toBeLessThan(1.35)
      }
    },
  )

  it.each(ROUNDS)(
    'draws a band in $name that holds the truth in at least three runs of four',
    ({ name, config, questions }) => {
      const random = seeded(29)
      for (const share of [1 / 3, 2 / 3, 1, 2]) {
        const truth = config.middle * share
        const held = Array.from({ length: 400 }, () => {
          const { low, high } = take(config, truth, questions, random)
          return low <= truth && truth <= high
        }).filter(Boolean).length
        expect(held / 400, `an ear of ${truth} ${name}`).toBeGreaterThan(0.75)
      }
    },
  )

  it.each(ROUNDS)(
    'stays inside its own range of $name however the answers go',
    ({ config }) => {
      for (const right of [true, false]) {
        let read = startQuickRead(config)
        for (let i = 0; i < 40; i++) read = answerQuickRead(read, right)
        const { value, low, high } = quickReading(read)
        for (const size of [value, low, high, read.level]) {
          expect(size).toBeGreaterThanOrEqual(config.min)
          expect(size).toBeLessThanOrEqual(config.max)
        }
        expect(low).toBeLessThanOrEqual(value)
        expect(value).toBeLessThanOrEqual(high)
      }
    },
  )
})
