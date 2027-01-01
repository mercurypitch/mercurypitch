// ============================================================
// Hall view: every door whole and in the middle, at every width
// ============================================================

import { describe, expect, it } from 'vitest'
import { between, cameraAt, frameHall, HALL_DOORS, HALL_PICTURE, namesThatFit, onCard, placeOf, stopAt, stopOf, strideAt, } from './hall-view'

const ALL = [0, 1, 2, 3, 4, 5]
/** Home's card from the narrowest phone to a desk, where it is 888 px wide on
 *  every window (HomePage.module.css). A docked sidebar leaves it narrow. */
const CARDS: readonly (readonly [number, number])[] = [
  [288, 312],
  [328, 333],
  [358, 349],
  [398, 350],
  [608, 350],
  [420, 386],
  [610, 386],
  [736, 386],
  [888, 386],
]

describe('a door that one stands before', () => {
  it.each(CARDS)('is whole and in the middle of %d by %d', (width, height) => {
    const frame = frameHall(width, height)
    for (const [place, door] of HALL_DOORS.entries()) {
      const box = onCard(frame, cameraAt(frame, place), door)
      expect((box.left + box.right) / 2).toBeCloseTo(width / 2, 1)
      expect(box.left).toBeGreaterThan(0)
      expect(box.right).toBeLessThan(width)
      expect(box.top).toBeGreaterThan(40)
      expect(box.bottom).toBeLessThan(height - 90)
      expect(box.bottom - box.top).toBeCloseTo(frame.door, 5)
    }
  })

  it.each(CARDS)('has picture to both edges of %d by %d', (width, height) => {
    const frame = frameHall(width, height)
    for (let place = -0.24; place <= 5.24; place += 0.04) {
      const { x, scale } = cameraAt(frame, place)
      const half = width / 2 / scale
      expect(x - half).toBeGreaterThanOrEqual(HALL_PICTURE.x - 0.001)
      expect(x + half).toBeLessThanOrEqual(
        HALL_PICTURE.x + HALL_PICTURE.width + 0.001,
      )
    }
  })

  it('comes evenly, with the next one the same way off', () => {
    const frame = frameHall(358, 350)
    for (let place = 0; place < 5; place++) {
      const next = onCard(frame, cameraAt(frame, place), HALL_DOORS[place + 1])
      const away = (next.left + next.right) / 2 - frame.width / 2
      expect(away).toBeGreaterThan(frame.stride * 0.9)
      expect(away).toBeLessThan(frame.stride * 1.75)
    }
  })
})

describe('rooms that somebody has hidden', () => {
  const rooms = [1, 2, 3, 5]

  it('are walked past, never a stop', () => {
    expect([0, 1, 2, 3].map((at) => placeOf(rooms, at))).toEqual(rooms)
    expect(placeOf(rooms, 2.5)).toBe(4)
    expect(placeOf(rooms, -0.2)).toBeCloseTo(0.8)
    expect(placeOf(rooms, 3.2)).toBeCloseTo(5.2)
    expect(placeOf(ALL, 2.25)).toBe(2.25)
  })

  it('are left for the nearest door, the one to the right first', () => {
    expect(stopOf(ALL, 4)).toBe(4)
    expect(stopOf([0, 1, 2, 3, 5], 4)).toBe(4)
    expect(stopOf(rooms, 0)).toBe(0)
    expect(stopOf([0, 1, 2], 4)).toBe(2)
  })

  it('make the way to the next door as much longer for the finger', () => {
    const frame = frameHall(358, 350)
    expect(strideAt(frame, rooms, 0.4)).toBeCloseTo(frame.stride)
    expect(strideAt(frame, rooms, 2.4)).toBeCloseTo(frame.stride * 2)
    expect(strideAt(frame, rooms, 3.2)).toBeCloseTo(frame.stride * 2)
    expect(strideAt(frame, [3], 0)).toBeCloseTo(frame.stride)
  })

  it('are no door to press', () => {
    const frame = frameHall(886, 386)
    const camera = cameraAt(frame, 3)
    const hidden = onCard(frame, camera, HALL_DOORS[4])
    const x = (hidden.left + hidden.right) / 2
    expect(stopAt(frame, camera, ALL, x, frame.middle)).toBe(4)
    expect(stopAt(frame, camera, rooms, x, frame.middle)).toBe(-1)
  })
})

it('goes evenly between two stops, and past the ends as it came', () => {
  const pans = [150, 40, -90]
  expect(pans.map((_, at) => between(pans, at))).toEqual(pans)
  expect(between(pans, 0.5)).toBe(95)
  expect(between(pans, -0.1)).toBeCloseTo(161)
  expect(between(pans, 2.1)).toBeCloseTo(-103)
  expect(between([7], 3)).toBe(7)
})

describe('a press', () => {
  it('finds the door in the middle and the one beside it', () => {
    const frame = frameHall(358, 350)
    const camera = cameraAt(frame, 3)
    expect(stopAt(frame, camera, ALL, 179, frame.middle)).toBe(3)
    const next = onCard(frame, camera, HALL_DOORS[4])
    const x = (next.left + next.right) / 2
    expect(stopAt(frame, camera, ALL, x, frame.middle)).toBe(4)
  })

  it('finds no door in the sky or on the floor', () => {
    const frame = frameHall(358, 350)
    const camera = cameraAt(frame, 3)
    expect(stopAt(frame, camera, ALL, 179, 8)).toBe(-1)
    expect(stopAt(frame, camera, ALL, 179, 330)).toBe(-1)
  })
})

describe('the names', () => {
  it('stand where all of them fit, and not one over another', () => {
    const shown = namesThatFit(358, [20, 179, 290], [40, 30, 35], 1)
    expect(shown[0]).toBe(0)
    expect(shown[1]).toBe(1)
    expect(shown[2]).toBeGreaterThan(0.9)
  })

  it('leave room to the nearer one when they are long', () => {
    const shown = namesThatFit(358, [80, 179, 280], [60, 70, 60], 1)
    expect(shown).toEqual([0, 1, 0])
  })

  it('look past a name that is not shown', () => {
    const shown = namesThatFit(886, [300, 360, 443], [20, 60, 60], 2)
    expect(shown[1]).toBe(0)
    expect(shown[0]).toBe(1)
  })
})
