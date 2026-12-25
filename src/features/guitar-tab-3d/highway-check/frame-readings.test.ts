// What a run's frame times come to.
import { describe, expect, it } from 'vitest'
import { heldRate, readFrames, screenRate } from './frame-readings'

/** Frame times `gap` ms apart, starting at `from`. */
const every = (gap: number, count: number, from = 0): number[] =>
  Array.from({ length: count }, (_, index) => from + index * gap)

describe('screenRate', () => {
  it('reads the rate of a screen from its empty frames', () => {
    expect(screenRate(every(1000 / 60, 60))).toBe(60)
    expect(screenRate(every(1000 / 120, 120))).toBe(120)
  })

  it('reads 30 on a phone in low power mode', () => {
    expect(screenRate(every(1000 / 30, 40))).toBe(30)
  })

  it('is not thrown by one long gap', () => {
    const times = [...every(1000 / 60, 30), ...every(1000 / 60, 30, 900)]
    expect(screenRate(times)).toBe(60)
  })

  it('says nothing from fewer than two frames', () => {
    expect(screenRate([])).toBeNull()
    expect(screenRate([5])).toBeNull()
  })
})

describe('heldRate', () => {
  it.each([
    [60, 45, 30],
    [120, 45, 40],
    [120, 60, 60],
    [60, 60, 60],
    [30, 45, 30],
    [60, 24, 20],
  ])('on a screen of %i, a cap of %i comes to %i', (screen, cap, rate) => {
    expect(heldRate(screen, cap)).toBe(rate)
  })

  it('is the rate of the screen where nothing is held back', () => {
    expect(heldRate(60, Number.POSITIVE_INFINITY)).toBe(60)
  })
})

describe('readFrames', () => {
  const draws = (count: number, ms: number): number[] =>
    Array.from({ length: count }, () => ms)

  it('reads a steady run as its rate, with nothing late', () => {
    const read = readFrames(every(1000 / 60, 601), draws(601, 4), 60)

    expect(read.fps).toBeCloseTo(60, 5)
    expect(read.slowestSecond).toBe(60)
    expect(read.late).toBe(0)
    expect(read.seconds).toBeCloseTo(10, 5)
    expect(read.drawTypical).toBe(4)
    expect(read.drawSlow).toBe(4)
  })

  it('finds the slowest second inside a run that is fine on average', () => {
    const start = every(1000 / 60, 301)
    const slow = every(50, 20, (start.at(-1) ?? 0) + 50)
    const end = every(1000 / 60, 300, (slow.at(-1) ?? 0) + 1000 / 60)
    const times = [...start, ...slow, ...end]
    const read = readFrames(times, draws(times.length, 4), 60)

    expect(read.fps).toBeGreaterThan(55)
    expect(read.slowestSecond).toBe(20)
    expect(read.late).toBe(20)
  })

  it('tells the usual draw from the slow ones', () => {
    const ms = [...draws(90, 5), ...draws(10, 25)]
    const read = readFrames(every(1000 / 60, 100), ms, 60)

    expect(read.drawTypical).toBe(5)
    expect(read.drawSlow).toBe(25)
  })

  it('counts a frame late against the rate the run could reach', () => {
    const at30 = every(1000 / 30, 60)

    expect(readFrames(at30, draws(60, 4), 30).late).toBe(0)
    expect(readFrames(at30, draws(60, 4), 60).late).toBe(59)
  })

  it('reads a run stopped before its second frame as nothing', () => {
    expect(readFrames([12], [4], 60).fps).toBe(0)
    expect(readFrames([], [], 60).fps).toBe(0)
  })
})
