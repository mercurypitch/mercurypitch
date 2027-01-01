// ============================================================
// fillBlockInstance — the chorus copy nobody watches happen
// ============================================================
//
// Auto-fill runs on finish, across four timing maps at once, minutes into a
// song. If one map gets the delta and another does not, the row still looks
// mapped — the highlighter just stops matching the words underneath it. These
// tests are mostly about the four staying in step.

import { describe, expect, it } from 'vitest'
import type { BlockFillPlan, BlockTimings, } from '@/features/stem-mixer/block-fill'
import { fillBlockInstance, openCopiesPastNext, pairSungLines, } from '@/features/stem-mixer/block-fill'

/** A two-line chorus at 10s, with its repeat starting at 40s. */
function chorus(): BlockTimings {
  return {
    lineTimes: [10, 12, undefined, undefined],
    wordTimings: { 0: [10, 11], 1: [12, 13] },
    wordEndTimings: { 0: [10.8, 11.9], 1: [12.8, 13.9] },
    wordSweepTimings: {
      0: {
        0: [
          { time: 10, progress: 0 },
          { time: 10.8, progress: 1 },
        ],
      },
    },
  }
}

/** The two lines of the first pass and of the repeat, `delta` seconds later. */
const plan = (delta: number): BlockFillPlan => ({
  pairs: [
    { from: 0, to: 2, words: true },
    { from: 1, to: 3, words: true },
  ],
  delta,
})
const SPAN = plan(30)
const fill = (timings: BlockTimings, by = SPAN): BlockTimings =>
  fillBlockInstance(timings, by).timings
/** The repeat keeps what it has and gets what it lacks. */
const complete = (timings: BlockTimings, by = SPAN) =>
  fillBlockInstance(timings, by, () => true)

describe('pairSungLines', () => {
  const LINES = ['One two', '~Rest~', 'Three', '', 'One two', 'Three four']

  it('pairs the sung lines in order, past a rest in one of the two', () => {
    expect(pairSungLines(LINES, [0, 1, 2], [4, 6])).toEqual([
      { from: 0, to: 4, words: true },
      { from: 2, to: 5, words: false },
    ])
    expect(pairSungLines(LINES, [4, 5], [0, 3])).toEqual([
      { from: 4, to: 0, words: true },
      { from: 5, to: 2, words: false },
    ])
  })

  it('stops where the shorter one ends', () => {
    expect(pairSungLines(LINES, [0, 1, 2], [4, 5])).toHaveLength(1)
    expect(pairSungLines(LINES, [0], [4, 6])).toHaveLength(1)
    expect(pairSungLines(LINES, [0, 1, 2], [3, 4])).toEqual([])
  })
})

describe('fillBlockInstance', () => {
  it('moves the line starts by the delta', () => {
    expect(fill(chorus()).lineTimes).toEqual([10, 12, 40, 42])
  })

  it('moves the word starts by the same delta', () => {
    const filled = fill(chorus())
    expect(filled.wordTimings[2]).toEqual([40, 41])
    expect(filled.wordTimings[3]).toEqual([42, 43])
  })

  it('moves the word ends too, so no word loses its length', () => {
    const filled = fill(chorus())
    expect(filled.wordEndTimings[2]).toEqual([40.8, 41.9])
    expect(filled.wordEndTimings[3]).toEqual([42.8, 43.9])
  })

  it('moves the sub-word splits, keeping each one at its own progress', () => {
    const filled = fill(chorus())
    expect(filled.wordSweepTimings[2]).toEqual({
      0: [
        { time: 40, progress: 0 },
        { time: 40.8, progress: 1 },
      ],
    })
  })

  it('leaves the template exactly as it was', () => {
    const filled = fill(chorus())
    expect(filled.lineTimes[0]).toBe(10)
    expect(filled.wordTimings[0]).toEqual([10, 11])
    expect(filled.wordEndTimings[0]).toEqual([10.8, 11.9])
  })

  it('does not mutate what it was given', () => {
    // The caller holds these as signal values, which Solid treats as
    // immutable. Writing through would leave the UI showing stale rows.
    const original = chorus()
    fill(original)
    expect(original.lineTimes).toEqual([10, 12, undefined, undefined])
    expect(original.wordTimings[2]).toBeUndefined()
    expect(original.wordSweepTimings[2]).toBeUndefined()
  })

  it('copies the sweeps rather than aliasing the template', () => {
    const filled = fill(chorus())
    filled.wordSweepTimings[2][0][0].time = 99
    expect(filled.wordSweepTimings[0][0][0].time).toBe(10)
  })

  it('skips a line the template never mapped', () => {
    // Half a chorus mapped should not blank the other half of its repeat,
    // which may already hold better work.
    const partial: BlockTimings = {
      lineTimes: [10, undefined, undefined, 55],
      wordTimings: {},
      wordEndTimings: {},
      wordSweepTimings: {},
    }
    expect(fill(partial).lineTimes).toEqual([10, undefined, 40, 55])
  })

  it('rounds to the millisecond rather than carrying float dust', () => {
    const timings: BlockTimings = {
      lineTimes: [0.1],
      wordTimings: { 0: [0.1] },
      wordEndTimings: {},
      wordSweepTimings: {},
    }
    const filled = fill(timings, {
      pairs: [{ from: 0, to: 1, words: true }],
      delta: 0.2,
    })
    expect(filled.lineTimes[1]).toBe(0.3)
    expect(filled.wordTimings[1]).toEqual([0.3])
  })

  it('handles a repeat that comes earlier than the template', () => {
    // Blocks are matched by text, so the first instance in the list is not
    // necessarily the first in the song.
    const filled = fill(chorus(), plan(-5))
    expect(filled.lineTimes[2]).toBe(5)
    expect(filled.wordTimings[2]).toEqual([5, 6])
  })

  it('copies no words onto a line with another number of them', () => {
    const filled = fill(chorus(), {
      pairs: [
        { from: 0, to: 2, words: true },
        { from: 1, to: 3, words: false },
      ],
      delta: 30,
    })
    expect(filled.lineTimes).toEqual([10, 12, 40, 42])
    expect(filled.wordTimings[3]).toBeUndefined()
  })

  it('leaves no old ends and splits under new words', () => {
    const timings = chorus()
    timings.wordEndTimings = { 2: [34.4, 35.2] }
    timings.wordSweepTimings = { 2: { 0: [{ time: 34.2, progress: 0.5 }] } }
    const filled = fill(timings)
    expect(filled.wordTimings[2]).toEqual([40, 41])
    expect(filled.wordEndTimings[2]).toBeUndefined()
    expect(filled.wordSweepTimings[2]).toBeUndefined()
  })

  it("moves the repeat's own words along where the first pass has none", () => {
    const timings = chorus()
    timings.wordTimings = { 2: [39, 39.6] }
    timings.wordEndTimings = { 2: [39.5, 40.1] }
    const filled = fill(timings)
    expect(filled.wordTimings).toEqual({ 2: [40, 40.6] })
    expect(filled.wordEndTimings).toEqual({ 2: [40.5, 41.1] })
  })
})

describe('fillBlockInstance where the repeat keeps what it has', () => {
  it('fills the lines that have no time, moved with the block', () => {
    const timings = chorus()
    timings.lineTimes[2] = 40
    timings.wordTimings[2] = [40, 41]
    const done = complete(timings)
    expect(done.filled).toEqual([3])
    expect(done.timings.lineTimes).toEqual([10, 12, 40, 42])
    expect(done.timings.wordTimings[3]).toEqual([42, 43])
    expect(done.timings.wordEndTimings[3]).toEqual([42.8, 43.9])
  })

  it('leaves a line with its own time and words as it is', () => {
    const timings = chorus()
    timings.lineTimes = [10, 12, 40, 42.6]
    timings.wordTimings[2] = [40, 41.3]
    timings.wordTimings[3] = [42.6, 43.4]
    const done = complete(timings)
    expect(done.filled).toEqual([])
    expect(done.timings).toEqual(timings)
  })

  it('gives a line with a time and no words the words, from its own start', () => {
    const timings = chorus()
    timings.lineTimes = [10, 12, 40, 42.6]
    const done = complete(timings)
    expect(done.filled).toEqual([2, 3])
    expect(done.timings.lineTimes).toEqual([10, 12, 40, 42.6])
    expect(done.timings.wordTimings[3]).toEqual([42.6, 43.6])
    expect(done.timings.wordEndTimings[3]).toEqual([43.4, 44.5])
  })

  it('skips a line the template never mapped', () => {
    const timings = chorus()
    timings.lineTimes = [10, undefined, 40, undefined]
    delete timings.wordTimings[1]
    timings.wordTimings[2] = [40, 41]
    expect(complete(timings).filled).toEqual([])
  })

  it('counts the first word alone as none: the pass of words puts it in', () => {
    const timings = chorus()
    timings.lineTimes = [10, 12, 40, 42.6]
    timings.wordTimings[2] = [40]
    timings.wordTimings[3] = [42.6]
    const done = complete(timings)
    expect(done.timings.wordTimings[2]).toEqual([40, 41])
    expect(done.timings.wordTimings[3]).toEqual([42.6, 43.6])
  })

  it('sets the words closer where the repeat is sung faster', () => {
    // Two seconds for the first line, and one where it comes again.
    const timings = chorus()
    timings.lineTimes = [10, 12, 40, 41]
    const done = complete(timings)
    expect(done.timings.wordTimings[2]).toEqual([40, 40.5])
    expect(done.timings.wordEndTimings[2]).toEqual([40.4, 40.95])
    // The last line has all the room it needs.
    expect(done.timings.wordTimings[3]).toEqual([41, 42])
  })

  it('gives no line a time past the next one that has its own', () => {
    const timings = chorus()
    timings.lineTimes = [10, 12, 40, undefined, 41.5]
    const done = complete(timings)
    expect(done.timings.lineTimes).toEqual([10, 12, 40, undefined, 41.5])
  })

  it('counts from the line above that has its own time', () => {
    const timings: BlockTimings = {
      lineTimes: [14, 17, 21, 34, 42, undefined],
      wordTimings: {},
      wordEndTimings: {},
      wordSweepTimings: {},
    }
    const done = complete(timings, {
      pairs: [0, 1, 2].map((row) => ({ from: row, to: row + 3, words: true })),
      delta: 20,
    })
    expect(done.timings.lineTimes.slice(3)).toEqual([34, 42, 46])
  })

  it('goes on from a line that stays, and leaves no old time where there is no room', () => {
    const threeLines = (again: (number | undefined)[]): BlockTimings => ({
      lineTimes: [14, 17, 21, ...again],
      wordTimings: { 4: [37, 37.4] },
      wordEndTimings: {},
      wordSweepTimings: {},
    })
    const pairs = [0, 1, 2].map((row) => ({
      from: row,
      to: row + 3,
      words: true,
    }))
    const second = fillBlockInstance(
      threeLines([34.2, 42, 41]),
      { pairs, delta: 20.2 },
      (row) => row === 4,
    )
    expect(second.timings.lineTimes.slice(3)).toEqual([34.2, 42, 46])
    const third = fillBlockInstance(
      threeLines([36.5, 37, 39]),
      { pairs, delta: 22.5 },
      (row) => row === 5,
    )
    expect(third.timings.lineTimes.slice(3)).toEqual([36.5, undefined, 39])
    expect(third.timings.wordTimings[4]).toBeUndefined()
    expect(third.filled).toEqual([3])
  })

  it('minds no time behind the repeat when told where it ends', () => {
    // A song mapped anew still has its old times further on.
    const timings = chorus()
    timings.lineTimes = [10, 12, 40, undefined, 41]
    const done = complete(timings, { ...SPAN, end: 4 }).timings
    expect(done.lineTimes.slice(2)).toEqual([40, 42, 41])
    timings.lineTimes[4] = 42.1
    const close = complete(timings, { ...SPAN, end: 4 }).timings
    expect(close.wordTimings[3]).toEqual([42, 43])
  })
})

describe('openCopiesPastNext', () => {
  const timings = (after: number | undefined): BlockTimings => ({
    lineTimes: [10, 12, 40, 44, after],
    wordTimings: { 3: [44, 44.5] },
    wordEndTimings: {},
    wordSweepTimings: {},
  })

  it('leaves a copied line open that would come after the next one', () => {
    const { timings: done, opened } = openCopiesPastNext(
      timings(43),
      SPAN,
      (row) => row === 3,
    )
    expect(opened).toEqual([3])
    expect(done.lineTimes).toEqual([10, 12, 40, undefined, 43])
    expect(done.wordTimings[3]).toBeUndefined()
  })

  it('goes back line by line, and never touches what was sung', () => {
    const all = openCopiesPastNext(timings(39), SPAN, () => true)
    expect(all.opened).toEqual([3, 2])
    expect(openCopiesPastNext(timings(39), SPAN, () => false).opened).toEqual(
      [],
    )
  })

  it('minds lines that start together as little as lines in order', () => {
    for (const after of [44, 50, undefined])
      expect(
        openCopiesPastNext(timings(after), SPAN, () => true).opened,
      ).toEqual([])
  })
})
