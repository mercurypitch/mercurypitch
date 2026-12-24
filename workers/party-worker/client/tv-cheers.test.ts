// ============================================================
// Party TV cheers — whose lights go up, when and where
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFlight, joinLine, MOST_FLYING, MOST_WAITING } from './tv-cheers'

const inARow = (names: string): string[] => names.split('')
const names = (line: readonly { guestId: string }[]): string =>
  line.map(({ guestId }) => guestId).join('')

describe('lights that wait their turn', () => {
  it('go up in the order they came', () => {
    const line = joinLine([{ guestId: 'a', since: 1 }], 'b', 2, 5)
    expect(line).toEqual([
      { guestId: 'a', since: 1 },
      { guestId: 'b', since: 5 },
      { guestId: 'b', since: 5 },
    ])
  })

  it('are no more than a few', () => {
    expect(joinLine([], 'a', 50, 0)).toHaveLength(MOST_WAITING)
  })

  it('make room for somebody who has none yet', () => {
    const full = joinLine([], 'a', MOST_WAITING, 0)
    expect(names(joinLine(full, 'b', 1, 0))).toBe('aaaaaaab')
  })

  it('are shared out evenly in the end', () => {
    let line: ReturnType<typeof joinLine> = []
    for (const guest of inARow('aaaaaaaabbbbbbbbcccccccc'))
      line = joinLine(line, guest, 1, 0)
    const count = (guest: string): number =>
      names(line)
        .split('')
        .filter((one) => one === guest).length
    expect(line).toHaveLength(MOST_WAITING)
    for (const guest of inARow('abc'))
      expect(count(guest)).toBeGreaterThanOrEqual(Math.floor(MOST_WAITING / 3))
  })
})

describe('lights in the air', () => {
  /** Where each light of a picture is, across the canvas. */
  let places: number[] = []
  const ctx = {
    save: () => undefined,
    restore: () => undefined,
    transform: () => undefined,
    scale: () => undefined,
    drawImage: () => undefined,
    // The first move of each goes to its place, the next one up from there.
    translate: (x: number, y: number) => {
      if (y === 0) places.push(x)
    },
  } as unknown as CanvasRenderingContext2D
  /** The two edges of a stage 1000 wide. */
  const edges = [
    { ctx, left: 0, width: 110, height: 560 },
    { ctx, left: 890, width: 110, height: 560 },
  ]
  type Flight = ReturnType<typeof createFlight>
  const paint = (flight: Flight, now: number): number[] => {
    places = []
    flight.paint(edges, now, MOST_FLYING)
    return places
  }

  beforeEach(() => {
    vi.stubGlobal('document', {
      createElement: () => ({ getContext: () => null }),
    })
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('leave one after the other, on both sides in turn, and burn out', () => {
    const flight = createFlight()
    flight.up('g1', 2, 10)
    expect(paint(flight, 10)).toHaveLength(1)
    expect(paint(flight, 10.02)).toHaveLength(1)
    const [left, right] = paint(flight, 10.2).sort((a, b) => a - b)
    expect(left).toBeLessThan(110)
    expect(right).toBeGreaterThan(890)
    expect(paint(flight, 11.5)).toHaveLength(2)
    expect(flight.isOver()).toBe(false)
    expect(paint(flight, 14)).toHaveLength(0)
    expect(flight.isOver()).toBe(true)
  })

  it('are too late when there was no place for them', () => {
    const flight = createFlight()
    flight.up('g1', 5, 10)
    expect(paint(flight, 13)).toHaveLength(0)
    expect(flight.isOver()).toBe(true)
  })

  it('never crowd the sky', () => {
    const flight = createFlight()
    let most = 0
    for (let now = 10; now < 20; now += 0.05) {
      flight.up('g1', 5, now)
      most = Math.max(most, paint(flight, now).length)
    }
    expect(most).toBe(MOST_FLYING)
  })
})
