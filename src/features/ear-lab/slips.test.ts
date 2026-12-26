import { describe, expect, it } from 'vitest'
import { NOTHING_HEARD } from '@/lib/ear/phrase'
import { runSlips, slipsOf } from './slips'

/** One missed round, as a run keeps it. */
const missed = (expected: string, answered: string | null) => ({
  correct: false,
  expected,
  answered,
})

const named = (id: string): string => id.toUpperCase()

describe("a run's slips", () => {
  it('counts what was taken for what, the most often first', () => {
    expect(
      runSlips(
        [
          missed('fa', 'mi'),
          missed('fa', 'sol'),
          { correct: true, expected: 'fa', answered: 'fa' },
          missed('fa', 'sol'),
        ],
        named,
      ),
    ).toEqual([
      {
        expected: 'FA',
        answered: 'SOL',
        count: 2,
        expectedId: 'fa',
        answeredId: 'sol',
      },
      {
        expected: 'FA',
        answered: 'MI',
        count: 1,
        expectedId: 'fa',
        answeredId: 'mi',
      },
    ])
  })

  it('leaves out a round the microphone heard nothing in', () => {
    const outcomes = [
      { correct: false, expectedId: 'e-steps-up', answeredId: NOTHING_HEARD },
      { correct: false, expectedId: 'e-steps-up', answeredId: NOTHING_HEARD },
      { correct: false, expectedId: 'e-steps-up', answeredId: 'Do Ti Re' },
    ]

    expect(slipsOf(outcomes, named)).toMatchObject([
      { expectedId: 'e-steps-up', answeredId: 'Do Ti Re', count: 1 },
    ])
    expect(slipsOf(outcomes.slice(0, 2), named)).toEqual([])
  })

  it('leaves out a round that was never answered', () => {
    expect(runSlips([missed('fa', null)], named)).toEqual([])
  })

  it('names no more than three', () => {
    const outcomes = ['do', 're', 'mi', 'sol'].map((id) => missed('fa', id))

    expect(runSlips(outcomes, named).map((slip) => slip.answered)).toEqual([
      'DO',
      'RE',
      'MI',
    ])
  })
})
