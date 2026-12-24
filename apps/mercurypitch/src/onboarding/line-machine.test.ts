// ============================================================
// The sung line's machine
// ============================================================

import { describe, expect, it } from 'vitest'
import type { LineEvent, LineState } from './line-machine'
import { LINE_START, lineListening, lineReducer, lineSays, lineUnderWay, } from './line-machine'
import type { LineScore } from './line-score'

const SCORE: LineScore = { hit: 8, total: 10, notes: [], lag: 0.1 }

const run = (...events: LineEvent[]): LineState =>
  events.reduce(lineReducer, LINE_START)

/** The mic tapped: Merc first, or the singer at once. */
const MERC_FIRST: LineEvent = { type: 'start', first: true }
const SINGER_FIRST: LineEvent = { type: 'start', first: false }
/** Merc has sung it, the mic shut. */
const HEARD: readonly LineEvent[] = [{ type: 'listen' }, { type: 'listened' }]

describe('lineReducer', () => {
  it('goes from the tap to the call, the turn and a score', () => {
    const states = [
      run(MERC_FIRST),
      run(MERC_FIRST, { type: 'mic-ready', run: 1 }),
      run(MERC_FIRST, { type: 'mic-ready', run: 1 }, { type: 'turn' }),
      run(
        MERC_FIRST,
        { type: 'mic-ready', run: 1 },
        { type: 'turn' },
        { type: 'scored', score: SCORE },
      ),
    ]
    expect(states.map((state) => state.phase)).toEqual([
      'starting',
      'call',
      'turn',
      'done',
    ])
    expect(states[3].score).toBe(SCORE)
  })

  it('has Merc sing it with the mic shut, then waits for the singer', () => {
    const listening = run({ type: 'listen' })
    expect(listening).toMatchObject({ phase: 'listen', heard: false })
    expect(lineListening(listening.phase)).toBe(false)
    expect(lineUnderWay(listening.phase)).toBe(true)
    expect(lineReducer(listening, { type: 'listened' })).toMatchObject({
      phase: 'ready',
      heard: true,
    })
  })

  it("goes straight to the singer's turn once he has sung it", () => {
    const turn = run(...HEARD, SINGER_FIRST, { type: 'mic-ready', run: 2 })
    expect(turn).toMatchObject({ phase: 'turn', heard: true })
  })

  it('takes a tap in his turn as the singer going ahead', () => {
    const turn = run({ type: 'listen' }, SINGER_FIRST, {
      type: 'mic-ready',
      run: 2,
    })
    expect(turn).toMatchObject({ phase: 'turn', heard: true })
  })

  it('has not heard a tune just picked, nor does it keep the last score', () => {
    const picked = run(
      ...HEARD,
      SINGER_FIRST,
      { type: 'mic-ready', run: 2 },
      { type: 'scored', score: SCORE },
      { type: 'listen', tune: 'three' },
    )
    // The tune and the score go in one step: a score is always its tune's.
    expect(picked).toMatchObject({
      phase: 'listen',
      tune: 'three',
      heard: false,
      score: null,
    })
    // The same tune, heard again, is one they know.
    expect(run(...HEARD, { type: 'listen' })).toMatchObject({
      tune: 'line',
      heard: true,
    })
    expect(lineReducer(picked, SINGER_FIRST).tune).toBe('three')
  })

  it('sings nothing over an open mic', () => {
    const turn = run(SINGER_FIRST, { type: 'mic-ready', run: 1 })
    expect(lineReducer(turn, { type: 'listen' })).toBe(turn)
  })

  it('drops the answer to an old start', () => {
    const state = run(MERC_FIRST, { type: 'stop' }, MERC_FIRST, {
      type: 'mic-ready',
      run: 1,
    })
    expect(state).toMatchObject({ phase: 'starting', run: 2 })
  })

  it('names a refused mic, and starts again from it', () => {
    const blocked = run(MERC_FIRST, {
      type: 'mic-failed',
      run: 1,
      block: 'denied',
    })
    expect(blocked).toMatchObject({ phase: 'blocked', block: 'denied' })
    expect(lineReducer(blocked, MERC_FIRST)).toMatchObject({
      phase: 'starting',
      block: null,
    })
  })

  it('stops back to ready from the call and the turn, never from a score', () => {
    const call = run(MERC_FIRST, { type: 'mic-ready', run: 1 })
    expect(lineReducer(call, { type: 'stop' }).phase).toBe('ready')
    const turn = lineReducer(call, { type: 'turn' })
    expect(lineReducer(turn, { type: 'stop' }).phase).toBe('ready')
    const done = lineReducer(turn, { type: 'scored', score: SCORE })
    expect(lineReducer(done, { type: 'stop' })).toBe(done)
    // And from Merc singing with the mic shut, still unheard.
    expect(run({ type: 'listen' }, { type: 'stop' })).toMatchObject({
      phase: 'ready',
      heard: false,
    })
  })

  it('misses a turn with no voice in it, and Once more starts afresh', () => {
    const missed = run(
      MERC_FIRST,
      { type: 'mic-ready', run: 1 },
      { type: 'turn' },
      { type: 'unheard' },
    )
    expect(missed.phase).toBe('missed')
    const done = run(
      MERC_FIRST,
      { type: 'mic-ready', run: 1 },
      { type: 'turn' },
      { type: 'scored', score: SCORE },
    )
    expect(lineReducer(done, MERC_FIRST)).toMatchObject({
      phase: 'starting',
      run: 2,
      score: null,
    })
  })

  it('scores only a turn', () => {
    const call = run(MERC_FIRST, { type: 'mic-ready', run: 1 })
    expect(lineReducer(call, { type: 'scored', score: SCORE })).toBe(call)
    expect(lineReducer(LINE_START, { type: 'turn' })).toBe(LINE_START)
    expect(lineReducer(LINE_START, { type: 'listened' })).toBe(LINE_START)
  })
})

describe('lineSays', () => {
  it("asks through Merc's call, then hands the turn over", () => {
    expect(lineSays(LINE_START)).toBe('ask')
    expect(lineSays(run(MERC_FIRST))).toBe('ask')
    const call = run(MERC_FIRST, { type: 'mic-ready', run: 1 })
    expect(lineSays(call)).toBe('ask')
    expect(lineSays(lineReducer(call, { type: 'turn' }))).toBe('turn')
  })

  it('tells a singer who has heard it what they can do, until they sing', () => {
    expect(lineSays(run({ type: 'listen' }))).toBe('ask')
    expect(lineSays(run(...HEARD))).toBe('go')
    // The line they tapped on stands while the mic opens.
    expect(lineSays(run(...HEARD, SINGER_FIRST))).toBe('go')
    expect(lineSays(run(...HEARD, { type: 'listen' }))).toBe('again')
  })

  it('says it is coming again on Once more, from the tap on', () => {
    const done: LineEvent[] = [
      MERC_FIRST,
      { type: 'mic-ready', run: 1 },
      { type: 'turn' },
      { type: 'scored', score: SCORE },
    ]
    expect(lineSays(run(...done, MERC_FIRST))).toBe('again')
    expect(
      lineSays(run(...done, MERC_FIRST, { type: 'mic-ready', run: 2 })),
    ).toBe('again')
  })

  it('says why the mic did not open, and that it still has not after a retry', () => {
    const blocked = run(MERC_FIRST, {
      type: 'mic-failed',
      run: 1,
      block: 'unavailable',
    })
    expect(lineSays(blocked)).toBe('blocked')
    const again = lineReducer(lineReducer(blocked, MERC_FIRST), {
      type: 'mic-failed',
      run: 2,
      block: 'unavailable',
    })
    expect(lineSays(again)).toBe('still-blocked')
  })

  it('starts the count of failures over once the mic opens', () => {
    const opened: LineEvent[] = [
      MERC_FIRST,
      { type: 'mic-failed', run: 1, block: 'unavailable' },
      MERC_FIRST,
      { type: 'mic-ready', run: 2 },
    ]
    expect(run(...opened).blocks).toBe(0)
    // The line sung, then Once more, and the mic will not open this time:
    // Merc says why as he did the first time, not that it still has not.
    const failed = run(
      ...opened,
      { type: 'turn' },
      { type: 'scored', score: SCORE },
      MERC_FIRST,
      { type: 'mic-failed', run: 3, block: 'unavailable' },
    )
    expect(failed.phase).toBe('blocked')
    expect(lineSays(failed)).toBe('blocked')
  })
})
