// ============================================================
// Hall motion, driven by time alone
// ============================================================

import { describe, expect, it } from 'vitest'
import type { HallMotion, HallMotionOptions } from './hall-motion'
import { createHallMotion } from './hall-motion'

interface Heard {
  readonly stop: number
  readonly stays: boolean
}

const hallOf = (
  options: Partial<HallMotionOptions> = {},
): { hall: HallMotion; heard: Heard[] } => {
  const heard: Heard[] = []
  const hall = createHallMotion({
    stops: 6,
    start: 2,
    still: () => false,
    onArrive: (stop, stays) => heard.push({ stop, stays }),
    ...options,
  })
  return { hall, heard }
}

/** Lets the hall run until it stands, a sixtieth of a second at a time, and
 *  says every place it was at. */
const untilItStands = (hall: HallMotion): number[] => {
  const places: number[] = []
  for (let frame = 0; frame < 600; frame++) {
    const more = hall.step(1 / 60)
    places.push(hall.at())
    if (!more) return places
  }
  throw new Error('the hall never stands')
}

/** A finger that goes this many doors on and lets go at this speed. */
const swipe = (hall: HallMotion, doors: number, speed: number): void => {
  const from = hall.grab()
  for (let k = 1; k <= 8; k++) hall.pull(from + (doors * k) / 8)
  hall.release(speed)
}

describe('the hall between two doors', () => {
  it('hardly gives near a door and runs ahead of the finger half way', () => {
    const { hall } = hallOf()
    const from = hall.grab()
    hall.pull(from + 0.1)
    expect(hall.at() - 2).toBeLessThan(0.06)
    hall.pull(from + 0.5)
    expect(hall.at()).toBeCloseTo(2.5, 5)
    hall.pull(from + 0.9)
    expect(hall.at() - 2).toBeGreaterThan(0.94)
  })

  it('gives a little past the first door and the last, and no more', () => {
    const { hall } = hallOf({ start: 0 })
    hall.grab()
    hall.pull(-0.3)
    const little = hall.at()
    expect(little).toBeLessThan(-0.05)
    hall.pull(-9)
    expect(hall.at()).toBeLessThan(little)
    expect(hall.at()).toBeGreaterThan(-0.25)

    const { hall: end } = hallOf({ start: 5 })
    end.grab()
    end.pull(14)
    expect(end.at()).toBeGreaterThan(5.1)
    expect(end.at()).toBeLessThan(5.25)
  })
})

describe('letting go', () => {
  it('stands exactly at a door after every swipe there is', () => {
    for (let doors = -4; doors <= 4; doors += 0.37) {
      for (const speed of [-26, -9, -3, -1, 0, 1, 3, 9, 26]) {
        const { hall } = hallOf()
        swipe(hall, doors, speed)
        untilItStands(hall)
        expect(Number.isInteger(hall.at())).toBe(true)
        expect(hall.at()).toBe(hall.goal())
        expect(hall.at()).toBeGreaterThanOrEqual(0)
        expect(hall.at()).toBeLessThanOrEqual(5)
      }
    }
  })

  it('goes on to the next door after a short quick swipe', () => {
    const { hall } = hallOf()
    swipe(hall, 0.3, 4)
    untilItStands(hall)
    expect(hall.at()).toBe(3)

    swipe(hall, -0.3, -4)
    untilItStands(hall)
    expect(hall.at()).toBe(2)
  })

  it('goes back to its door after a short slow one', () => {
    const { hall } = hallOf()
    swipe(hall, 0.3, 0)
    untilItStands(hall)
    expect(hall.at()).toBe(2)
  })

  it('goes several doors with one hard swing, and never past the last', () => {
    const { hall } = hallOf({ start: 0 })
    swipe(hall, 2.2, 22)
    untilItStands(hall)
    expect(hall.at()).toBeGreaterThanOrEqual(4)

    swipe(hall, 3, 40)
    untilItStands(hall)
    expect(hall.at()).toBe(5)
  })

  it('sets off at a pace one can follow, however hard the swing', () => {
    const { hall } = hallOf({ start: 0 })
    swipe(hall, 1, 200)
    const from = hall.at()
    hall.step(1 / 60)
    expect(hall.at() - from).toBeLessThan(0.3)
  })

  it('turns round without a swing when it was let go just past a door', () => {
    const { hall } = hallOf()
    swipe(hall, 1.15, 9)
    const from = hall.at()
    expect(hall.goal()).toBe(3)
    expect(Math.max(...untilItStands(hall)) - from).toBeLessThan(0.03)
  })

  it('runs door by door, never in a blur', () => {
    const { hall } = hallOf({ start: 0 })
    hall.go(5)
    const places = untilItStands(hall)
    const steps = places.map((at, k) => at - (places[k - 1] ?? 0))
    expect(Math.max(...steps)).toBeLessThan(0.45)
    // Five doors in 1.2 seconds, and then it only comes to rest.
    expect(places.findIndex((at) => at > 4.99)).toBeLessThan(72)
  })

  it('goes back without a sound when the page takes the swipe', () => {
    const { hall, heard } = hallOf()
    hall.grab()
    hall.pull(2.4)
    heard.length = 0
    hall.drop()
    untilItStands(hall)
    expect(hall.at()).toBe(2)
    expect(heard).toEqual([])
  })
})

describe('the sound of the doors', () => {
  it('is heard once for every door, the last one as where it stays', () => {
    const { hall, heard } = hallOf({ start: 0 })
    hall.go(4)
    untilItStands(hall)
    expect(heard).toEqual([
      { stop: 1, stays: false },
      { stop: 2, stays: false },
      { stop: 3, stays: false },
      { stop: 4, stays: true },
    ])
  })

  it('is heard as the finger brings a door, and not again as it lets go', () => {
    const { hall, heard } = hallOf()
    swipe(hall, 1, 0)
    expect(heard).toEqual([{ stop: 3, stays: true }])
    untilItStands(hall)
    expect(heard).toHaveLength(1)
  })

  it('is not heard for a push that stays at its door', () => {
    const { hall, heard } = hallOf()
    swipe(hall, 0.3, 0)
    untilItStands(hall)
    expect(heard).toEqual([])
  })

  it('is not heard at the end of the hall, however hard it is pushed', () => {
    const { hall, heard } = hallOf({ start: 5 })
    swipe(hall, 3, 20)
    untilItStands(hall)
    expect(hall.at()).toBe(5)
    expect(heard).toEqual([])
  })

  it('is heard again once the door was left by more than half', () => {
    const { hall, heard } = hallOf()
    hall.grab()
    hall.pull(2.4)
    hall.pull(2)
    expect(heard).toEqual([])
    hall.pull(2.8)
    hall.pull(2)
    expect(heard.map((door) => door.stop)).toEqual([2])
  })
})

describe('a finger on a moving hall', () => {
  const after = (hall: HallMotion, frames: number): void => {
    for (let frame = 0; frame < frames; frame++) hall.step(1 / 60)
  }

  it('holds it where it is, and lets it go on to the door that was pressed', () => {
    // A double click is this quick.
    for (const frames of [2, 6, 12]) {
      for (const door of [0, 1, 3, 5]) {
        const { hall, heard } = hallOf()
        hall.go(door)
        after(hall, frames)
        const there = hall.at()
        expect(there).not.toBe(2)
        hall.grab()
        expect(hall.caught()).toBe(true)
        expect(hall.step(1 / 60)).toBe(false)
        expect(hall.at()).toBe(there)
        hall.release(0)
        untilItStands(hall)
        expect(hall.at()).toBe(door)
        expect(heard.at(-1)).toEqual({ stop: door, stays: true })
      }
    }
  })

  it('goes on as well when the page takes the finger for its own way', () => {
    const { hall } = hallOf()
    hall.go(3)
    after(hall, 4)
    hall.grab()
    hall.drop()
    untilItStands(hall)
    expect(hall.at()).toBe(3)
  })

  it('ends a swing at the door that comes next', () => {
    const { hall } = hallOf({ start: 0 })
    // A door that was pressed before the swing counts no more.
    hall.go(0)
    untilItStands(hall)
    swipe(hall, 1, 30)
    expect(hall.goal()).toBeGreaterThanOrEqual(3)
    after(hall, 2)
    const there = hall.at()
    hall.grab()
    hall.release(0)
    untilItStands(hall)
    expect(hall.at()).toBeGreaterThan(there - 0.2)
    expect(hall.at()).toBeLessThan(there + 1)
    expect(hall.at()).toBeLessThan(3)
  })

  it('does not hold one that is as good as there', () => {
    const { hall } = hallOf()
    hall.go(3)
    while (Math.abs(hall.at() - 3) > 0.01) hall.step(1 / 60)
    hall.grab()
    expect(hall.caught()).toBe(false)
    hall.release(0)
    expect(hall.at()).toBe(3)
    expect(hall.moving()).toBe(false)
  })
})

describe('the door that is chosen', () => {
  it('is where it goes, and the nearest one while a finger holds it', () => {
    const { hall } = hallOf()
    hall.go(4)
    expect(hall.chosen()).toBe(4)
    untilItStands(hall)
    hall.grab()
    hall.pull(2.9)
    expect(hall.chosen()).toBe(3)
  })
})

describe('with less motion', () => {
  it('comes to a door though the finger began where there was more', () => {
    // A phone is turned with a finger on the hall, and all doors are in sight.
    let still = false
    const { hall } = hallOf({ still: () => still })
    hall.grab()
    hall.pull(2.45)
    still = true
    hall.release(0)
    expect(hall.at()).toBe(2)
    expect(hall.moving()).toBe(false)
  })

  it('stands only at doors, with one sound for the way', () => {
    const { hall, heard } = hallOf({ still: () => true })
    hall.go(5)
    expect(hall.at()).toBe(5)
    expect(hall.moving()).toBe(false)
    expect(heard).toEqual([{ stop: 5, stays: true }])
  })

  it('goes from door to door under the finger', () => {
    const { hall, heard } = hallOf({ still: () => true })
    const from = hall.grab()
    const places = new Set<number>()
    for (let k = 1; k <= 20; k++) {
      hall.pull(from + k / 10)
      places.add(hall.at())
    }
    hall.release(9)
    expect([...places]).toEqual([2, 3, 4])
    expect(hall.at()).toBe(4)
    expect(heard.map((door) => door.stop)).toEqual([3, 4])
  })
})

describe('when the rooms change', () => {
  it('stands at the door it is told, without a sound', () => {
    const { hall, heard } = hallOf({ start: 5 })
    hall.stand(3, 5)
    expect(hall.at()).toBe(3)
    expect(hall.goal()).toBe(3)
    hall.go(9)
    untilItStands(hall)
    expect(hall.at()).toBe(4)
    expect(heard).toEqual([{ stop: 4, stays: true }])
  })

  it('has one door at least', () => {
    const { hall } = hallOf({ stops: 1, start: 0 })
    swipe(hall, 2, 9)
    untilItStands(hall)
    expect(hall.at()).toBe(0)
  })
})
