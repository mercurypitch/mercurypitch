// ============================================================
// The frame ladder: sharpness goes first, then the floor, then the movement
// ============================================================

import { describe, expect, it } from 'vitest'
import type { FrameLadder, LadderVerdict } from './frame-ladder'
import { createFrameLadder, LADDER } from './frame-ladder'

/** Frames of `ms` each until the ladder moves, or `most` of them. */
function run(ladder: FrameLadder, ms: number, most = 60): LadderVerdict {
  for (let i = 0; i < most; i++) {
    const verdict = ladder.feed(ms)
    if (verdict !== 'keep') return verdict
  }
  return 'keep'
}

describe('the frame ladder', () => {
  it('gives up sharpness, then sharpness again, then the floor, and last the movement', () => {
    const ladder = createFrameLadder()
    expect(ladder.step()).toEqual({ density: 2, mirror: true })
    expect(run(ladder, 80)).toBe('change')
    expect(ladder.step()).toEqual({ density: 1.5, mirror: true })
    expect(run(ladder, 70)).toBe('change')
    expect(ladder.step()).toEqual({ density: 1, mirror: true })
    expect(run(ladder, 62)).toBe('change')
    expect(ladder.step()).toEqual({ density: 1, mirror: false })
    expect(run(ladder, 60)).toBe('flat')
  })

  it.each([8.3, 11.1, 16.7])('keeps everything at %s ms a frame', (ms) => {
    const ladder = createFrameLadder()
    expect(run(ladder, ms, 500)).toBe('keep')
    expect(ladder.step()).toBe(LADDER[0])
  })

  it('is not moved by one slow frame', () => {
    const ladder = createFrameLadder()
    for (let i = 0; i < 400; i++) {
      expect(ladder.feed(i % 9 === 0 ? 90 : 16.7)).toBe('keep')
    }
  })

  it('takes a phone that caps at 30 a second for what it is, and gives the sharpness back', () => {
    const ladder = createFrameLadder()
    expect(run(ladder, 33.3)).toBe('change')
    expect(run(ladder, 33.3)).toBe('change')
    // Two cuts bought nothing: the cap, not the picture, sets the pace.
    expect(run(ladder, 33.3)).toBe('change')
    expect(ladder.step()).toBe(LADDER[0])
    expect(run(ladder, 33.3, 500)).toBe('keep')
  })

  it('sees at once when there is no hope', () => {
    const ladder = createFrameLadder()
    let frames = 0
    while (ladder.feed(300) === 'keep') frames++
    expect(frames).toBeLessThan(9)
  })

  it('settles for a soft picture that moves well enough', () => {
    const ladder = createFrameLadder(3)
    expect(run(ladder, 40, 500)).toBe('keep')
  })

  it('starts where it is told to, and no further than its end', () => {
    expect(createFrameLadder(2).step()).toBe(LADDER[2])
    expect(createFrameLadder(9).step()).toBe(LADDER[3])
  })
})
