// ============================================================
// The light in the card's side: which side has it, and where two voices meet
// ============================================================

import { describe, expect, it } from 'vitest'
import { edgeLight, edgeShine, meetingHeight } from './card-edge'
import { lookAt, REVEAL_END } from './reveal-clock'

const REST = lookAt(REVEAL_END).angle

/** Of a card in the middle of the stage, with motion on. */
const light = (yaw: number) => edgeLight(yaw, 0, false)

describe('the side toward the eye', () => {
  it('is the piano’s for the first half round, the other one after it', () => {
    for (const yaw of [20, 90, 160]) {
      expect(light(yaw).side).toBe(-1)
      expect(light(yaw + 180).side).toBe(1)
      expect(light(yaw - 360).side).toBe(-1)
    }
  })

  it('is out of sight on a card that shows a face, and on the resting one', () => {
    for (const yaw of [0, 180, 360, REST, REST + 180]) {
      expect(light(yaw).facing).toBe(0)
    }
  })

  it('faces the eye the more the further round it comes, fully at a quarter', () => {
    let last = 0
    for (let yaw = 10; yaw <= 90; yaw += 10) {
      const { facing } = light(yaw)
      expect(facing).toBeGreaterThan(last)
      expect(light(180 - yaw).facing).toBeCloseTo(facing, 6)
      last = facing
    }
    expect(last).toBeCloseTo(1, 6)
  })

  it('does so later on a card left of the middle, and is in sight there at rest', () => {
    // Half a card's height to the left, as beside the words on a computer.
    const aside = (yaw: number) => edgeLight(yaw, 0.5, false)
    const square = 90 + (Math.atan2(0.5, 2.6) * 180) / Math.PI
    expect(aside(square).facing).toBeCloseTo(1, 6)
    expect(aside(square).gap).toBeCloseTo(0, 6)
    expect(aside(90).facing).toBeLessThan(0.99)
    expect(aside(REST).side).toBe(1)
    expect(aside(REST).facing).toBeGreaterThan(0.1)
  })
})

describe('the two lights', () => {
  it('come nearer as the side turns to the eye, and part again after', () => {
    for (let yaw = 10; yaw < 90; yaw += 10) {
      expect(light(yaw + 10).gap).toBeLessThan(light(yaw).gap)
      expect(light(180 - yaw).gap).toBeCloseTo(light(yaw).gap, 6)
    }
    expect(light(90).gap).toBe(0)
    expect(light(270).gap).toBe(0)
  })

  it('flash where they meet, and only then', () => {
    expect(light(90).flash).toBe(1)
    expect(light(80).flash).toBeGreaterThan(0)
    expect(light(80).flash).toBeLessThan(light(85).flash)
    expect(light(60).flash).toBe(0)
  })

  it('stand together at every angle where motion is switched off', () => {
    for (const yaw of [20, 60, 90, 130, 300]) {
      const { gap, flash } = edgeLight(yaw, 0, true)
      expect([gap, flash]).toEqual([0, 1])
    }
  })
})

describe('how brightly they shine', () => {
  it('is in full on every phone while the clock turns the card', () => {
    // The tallest is a card of 639 px, on a phone of 440 by 956.
    for (const height of [0, 324, 595, 639]) {
      expect(edgeShine(height, 0)).toBe(1)
    }
  })

  it('is less the bigger the card, and nothing on one that fills a 4K screen', () => {
    let last = 1
    for (const height of [747, 896, 988, 1190, 1400]) {
      const now = edgeShine(height, 0)
      expect(now).toBeLessThan(last)
      last = now
    }
    expect(last).toBeGreaterThan(0)
    expect(edgeShine(1792, 0)).toBe(0)
  })

  it('comes back as the card settles, and is in full on every one at rest', () => {
    for (const height of [595, 747, 1133, 1792]) {
      let last = edgeShine(height, 0)
      for (const settle of [0.3, 0.6, 1]) {
        const now = edgeShine(height, settle)
        expect(now).toBeGreaterThanOrEqual(last)
        last = now
      }
      expect(last).toBe(1)
    }
  })
})

describe('where they meet', () => {
  it('is the middle of the notes that both have', () => {
    // G3 to C6 and A3 to E6 have A3 to C6 in common.
    const high = meetingHeight({ low: 55, high: 84 }, { low: 57, high: 88 })
    expect(high).toBe(
      meetingHeight({ low: 57, high: 84 }, { low: 57, high: 84 }),
    )
    const low = meetingHeight({ low: 40, high: 62 }, { low: 43, high: 67 })
    expect(low).toBeLessThan(high)
  })

  it('is on the piano’s part of the side for every voice', () => {
    for (const [low, high] of [
      [20, 40],
      [36, 60],
      [60, 96],
      [90, 110],
    ]) {
      const at = meetingHeight({ low, high }, { low, high })
      expect(Math.abs(at)).toBeLessThan(0.44)
    }
  })
})
