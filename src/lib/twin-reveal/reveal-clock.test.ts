// ============================================================
// The reveal's clock: the mockup's moments, and no jump between two frames
// ============================================================

import { describe, expect, it } from 'vitest'
import type { RevealLook } from './reveal-clock'
import { lineAt, lookAt, REVEAL_DONE, REVEAL_END, REVEAL_LAND, skipFrom, skipLook, turnAt, } from './reveal-clock'

const FRAME = 1 / 60
const moments = Array.from(
  { length: Math.floor(REVEAL_END / FRAME) },
  (_, i) => i * FRAME,
)

describe('the turn', () => {
  it.each([
    [0, 0],
    [1.1, 704],
    [2.25, 1232],
    [3, 1284],
    [3.62, 1593],
    [5.15, 1656],
    [5.6, 1772],
    [REVEAL_LAND, 2153],
  ])('stands at the mockup’s angle at %s s', (t, angle) => {
    expect(turnAt(t)).toBeCloseTo(angle, 6)
  })

  it('never jerks: its speed changes by little from frame to frame', () => {
    let last = turnAt(0)
    let speed = 640 * FRAME
    for (const t of moments.slice(1)) {
      const now = turnAt(t)
      // Half a degree a frame more or less, at most three.
      expect(Math.abs(now - last - speed)).toBeLessThan(3)
      speed = now - last
      last = now
    }
  })

  it('stands still from the landing on', () => {
    expect(turnAt(REVEAL_LAND + 0.2)).toBe(turnAt(REVEAL_END))
  })
})

describe('the golden line', () => {
  it('waits, climbs a third, waits for the card to come round, and ends whole', () => {
    expect(lineAt(1.2)).toBe(0)
    expect(lineAt(3.2)).toBeCloseTo(0.34, 6)
    expect(lineAt(3.6)).toBeCloseTo(0.34, 6)
    expect(lineAt(5)).toBe(1)
  })

  it('only ever grows', () => {
    let last = 0
    for (const t of moments) {
      expect(lineAt(t)).toBeGreaterThanOrEqual(last)
      last = lineAt(t)
    }
  })
})

describe('the end', () => {
  it('is the twin’s side in full light, its print on, in its resting place', () => {
    const end = lookAt(REVEAL_END)
    // Six turns, seven degrees short: the rest the mockup leaves it in.
    expect(end.angle).toBe(6 * 360 - 7)
    expect(end.size).toBeCloseTo(1, 6)
    expect(end.veil).toBeCloseTo(0, 6)
    expect(end.caption).toBe(1)
    expect(end.line).toBe(1)
    expect(end.settle).toBe(1)
  })

  it('has the buttons a moment before the last frame', () => {
    expect(REVEAL_DONE).toBeLessThan(REVEAL_END)
    expect(REVEAL_DONE).toBeGreaterThan(REVEAL_LAND)
  })
})

describe('a skip', () => {
  const keys = Object.keys(lookAt(0)) as (keyof RevealLook)[]

  it.each([0, 0.6, 1.9, 3.3, 4.8, 5.7, 6.8])(
    'from %s s turns forward, by less than one round',
    (t) => {
      const from = skipFrom(t)
      const turn = lookAt(REVEAL_END).angle - from.angle
      expect(turn).toBeGreaterThanOrEqual(0)
      expect(turn).toBeLessThan(360)
      // The same side of the card as the moment it was skipped at.
      const off = (((from.angle - lookAt(t).angle) % 360) + 360) % 360
      expect(Math.min(off, 360 - off)).toBeCloseTo(0, 6)
    },
  )

  it('starts where the card is and ends where the sequence ends', () => {
    const from = skipFrom(4.1)
    for (const key of keys) {
      expect(skipLook(from, 0)[key]).toBeCloseTo(from[key], 6)
      expect(skipLook(from, 1)[key]).toBeCloseTo(lookAt(REVEAL_END)[key], 6)
    }
  })
})
