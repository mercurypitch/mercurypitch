// ============================================================
// Run tally: the count, the bar that caught the player, the clean stretch
// ============================================================

import { describe, expect, it } from 'vitest'
import { buildBars } from '@/lib/midi-bars'
import type { AskedNote } from './run-tally'
import { tallyBars, tallyRun } from './run-tally'

const FOUR_FOUR = buildBars(64, undefined)

/** Bars written as text: `x` landed, `.` missed, one beat each. */
function run(...bars: string[]): AskedNote[] {
  return bars.flatMap((bar, at) =>
    [...bar].flatMap((mark, beat) =>
      mark === ' ' ? [] : [{ beat: at * 4 + beat, landed: mark === 'x' }],
    ),
  )
}

describe('a run in counted notes', () => {
  it('counts what landed of what was asked for', () => {
    const tally = tallyRun(run('xxxx', 'x..x', 'xxxx'), FOUR_FOUR)

    expect(tally).toMatchObject({ landed: 10, asked: 12 })
  })

  it('counts bars as a player does, from one, by the song’s own bar lines', () => {
    const waltz = buildBars(12, [{ beat: 0, numerator: 3, denominator: 4 }])

    const bars = tallyBars(
      [
        { beat: 2.9, landed: true },
        { beat: 3, landed: false },
        { beat: 8, landed: true },
      ],
      waltz,
    )

    expect(bars).toEqual([
      { bar: 1, startBeat: 0, landed: 1, asked: 1 },
      { bar: 2, startBeat: 3, landed: 0, asked: 1 },
      { bar: 3, startBeat: 6, landed: 1, asked: 1 },
    ])
  })

  it('names the bar where the most notes went', () => {
    const tally = tallyRun(run('x.xx', 'x..x', 'xx.x'), FOUR_FOUR)

    expect(tally.caughtBy).toEqual({
      bar: 2,
      startBeat: 4,
      landed: 2,
      asked: 4,
    })
  })

  it('takes the bar that lost the larger share when two lost as many', () => {
    const tally = tallyRun(run('x..x', 'x.. ', 'x.. '), FOUR_FOUR)

    expect(tally.caughtBy?.bar).toBe(2)
  })

  it('names no bar when every note landed', () => {
    const tally = tallyRun(run('xxxx', 'xxxx'), FOUR_FOUR)

    expect(tally.caughtBy).toBeNull()
    expect(tally.cleanest).toEqual({ fromBar: 1, toBar: 2, notes: 8 })
  })

  it('finds the clean stretch with the most notes, across a bar of rest', () => {
    const tally = tallyRun(
      run('xx  ', 'xx  ', '.xxx', 'xxxx', '    ', 'xxxx', 'x..x'),
      FOUR_FOUR,
    )

    expect(tally.cleanest).toEqual({ fromBar: 4, toBar: 6, notes: 8 })
  })

  it('does not call one clean bar a stretch', () => {
    const tally = tallyRun(run('x.xx', 'xxxx', 'xx.x'), FOUR_FOUR)

    expect(tally.cleanest).toBeNull()
  })

  it('has nothing to say of a run that asked for nothing', () => {
    expect(tallyRun([], FOUR_FOUR)).toEqual({
      landed: 0,
      asked: 0,
      caughtBy: null,
      cleanest: null,
    })
  })
})
