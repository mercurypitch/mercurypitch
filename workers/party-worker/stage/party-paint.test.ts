import { describe, expect, it } from 'vitest'
import { countIn } from './party-paint'
import { stageSong } from './stage-song'

const { lyrics } = stageSong({
  title: 'A song',
  duration: 60,
  lines: [
    {
      startSec: 8,
      text: 'One two',
      wordStartsSec: [8, 9],
      wordEndsSec: [9, 10],
    },
    { startSec: 20, text: 'Three', wordStartsSec: [20], wordEndsSec: [21] },
    { startSec: 23, text: 'Four', wordStartsSec: [23], wordEndsSec: [24] },
  ],
  notes: [],
})

describe('the count-in', () => {
  it('goes out dot by dot over the last three seconds of a wait', () => {
    const at = (position: number) => countIn(lyrics, position)
    expect([4.9, 5, 5.9, 6.5, 7.5, 8].map(at)).toEqual([null, 3, 3, 2, 1, null])
    // The long rest after the first line counts in the second.
    expect([12, 17.5, 19.9].map(at)).toEqual([null, 3, 1])
  })

  it('stays away between lines that follow each other, and after the last', () => {
    expect([20.5, 22, 22.9, 40].map((at) => countIn(lyrics, at))).toEqual([
      null,
      null,
      null,
      null,
    ])
    expect(countIn([], 3)).toBeNull()
  })
})
