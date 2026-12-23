// firstSungLine: where a song's singing starts, past its rests.

import { describe, expect, it } from 'vitest'
import { firstSungLine } from './stage-opening'

describe('firstSungLine', () => {
  it('skips the countdown before the first words', () => {
    const lines = [
      { time: 0, words: [] },
      { time: 15.84, words: ['Lay,', 'and', 'put'] },
      { time: 21, words: ['And', 'keep'] },
    ]
    expect(firstSungLine(lines)).toEqual({
      time: 15.84,
      text: 'Lay, and put',
    })
  })

  it('takes the earliest line, whatever order they come in', () => {
    const lines = [
      { time: 30, words: ['later'] },
      { time: 12, words: ['first'] },
    ]
    expect(firstSungLine(lines)?.text).toBe('first')
  })

  it('has nothing to say for a song with no timed words', () => {
    expect(firstSungLine([])).toBeNull()
    expect(firstSungLine([{ time: 0, words: [] }])).toBeNull()
    expect(firstSungLine([{ time: Number.NaN, words: ['la'] }])).toBeNull()
  })
})
