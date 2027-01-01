// ============================================================
// Hall card view: names, lines and light of the door in the middle
// ============================================================

import { describe, expect, it } from 'vitest'
import { rimOf, seeHall } from './hall-card-view'
import { frameHall, HALL_DOORS } from './hall-view'

const ALL = [0, 1, 2, 3, 4, 5]
/** About what the names measure in Outfit at 25 px. */
const WIDTHS = [84, 62, 78, 96, 54, 74]
const phone = frameHall(358, 349)
const see = (
  at: number,
  more: Partial<Parameters<typeof seeHall>[0]> = {},
): ReturnType<typeof seeHall> =>
  seeHall({ frame: phone, rooms: ALL, at, zoom: 0, widths: WIDTHS, ...more })

describe('the door in the middle', () => {
  it.each(ALL)('has its name whole under it, at door %d', (at) => {
    const { names } = see(at)
    expect(names[at].x).toBeCloseTo(179, 1)
    expect(names[at].y).toBeCloseTo(0, 5)
    expect(names[at]).toMatchObject({
      scale: 1,
      opacity: 1,
      line: 1,
      pressable: true,
    })
    // What one does in a room is said of that one alone.
    for (const other of ALL) {
      if (other !== at) expect(names[other].line).toBe(0)
    }
  })

  it.each(ALL)('is the only open one, at door %d', (at) => {
    const { open, rims } = see(at)
    expect(open).toEqual(ALL.map((door) => (door === at ? 1 : 0)))
    expect(rims[at]).toMatchObject({ open: 1, opacity: 1 })
    expect(rims[at].scale).toBeCloseTo(1, 5)
  })

  it('closes as the next one opens, and both are half open between them', () => {
    const { open } = see(2.5)
    expect(open[2]).toBeCloseTo(open[3], 5)
    expect(open[2]).toBeGreaterThan(0)
    expect(open[2]).toBeLessThan(0.2)
  })
})

describe('a name', () => {
  it('is never half a name: one that the card would cut is not there', () => {
    for (let at = -0.2; at <= 5.2; at += 0.05) {
      const { names } = see(at)
      for (const [stop, name] of names.entries()) {
        if (name.opacity < 0.02) continue
        const half = (WIDTHS[stop] * name.scale) / 2
        expect(name.x - half).toBeGreaterThan(0)
        expect(name.x + half).toBeLessThan(358)
      }
    }
  })

  it('that can’t be read can’t be pressed', () => {
    for (let at = 0; at <= 5; at += 0.1) {
      for (const name of see(at).names) {
        if (name.opacity < 0.2) expect(name.pressable).toBe(false)
      }
    }
  })
})

describe('the light', () => {
  it('goes from a door that the card’s edge cuts', () => {
    const { gone } = see(3)
    expect(gone[3]).toBe(0)
    expect(gone[0]).toBe(1)
  })

  it('stays out of the rooms that somebody has hidden', () => {
    const rooms = [0, 1, 2, 3, 5]
    const between = see(3.5, { rooms, widths: [84, 62, 78, 96, 74] })
    expect(between.place).toBe(4)
    expect(between.open[4]).toBe(0)
    expect(between.names).toHaveLength(5)
  })
})

describe('the way into a room', () => {
  it('takes its gold line with it and darkens no door', () => {
    const inside = see(4, { zoom: 1 })
    expect(inside.rims[4].opacity).toBe(0)
    expect(inside.gone).toEqual([0, 0, 0, 0, 0, 0])
    expect(inside.camera.scale).toBeCloseTo(see(4).camera.scale * 2.9, 5)
  })
})

it('moves the dot by one dot a door, and the sky by half a card', () => {
  expect(see(5).dot - see(0).dot).toBe(70)
  expect(see(0).sky - see(5).sky).toBe(179)
})

it('draws the gold line inside the door it goes around', () => {
  for (const door of HALL_DOORS) {
    const { left, right } = rimOf(door, 190)
    const width = (door.width * 190) / door.height
    for (const path of [left, right]) {
      const numbers = path.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []
      expect(numbers.length % 2).toBe(0)
      for (const [i, value] of numbers.entries()) {
        const most = i % 2 === 0 ? width * 1.03 : 190
        expect(value).toBeGreaterThan(i % 2 === 0 ? width * -0.03 : 0)
        expect(value).toBeLessThan(most)
      }
    }
  }
})
