// ============================================================
// Party TV cheers — whose lights go up, when and where
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as CheerLightModule from './cheer-light'
import type { CheerLight } from './cheer-light'
import { OPEN, RISE } from './cheer-light'
import { GUEST_LIGHTS } from './guest-light'
import { NEXT_LINE_SHARE } from './stage-api'
import type { Air } from './tv-cheers'
import { airAtCount, airAtNight, airBeside, airOnStage, airUnderScore, createCheerLights, createFlight, ENCORE_MS, joinLine, MOST_WAITING, } from './tv-cheers'

/** What a picture shows. How a light looks is for cheer-light.test.ts. */
type Shown = CheerLight & { age: number; isStill: boolean }
let shown: Shown[] = []
vi.mock('./cheer-light', async (original) => {
  const take =
    (isStill: boolean) =>
    (_: unknown, light: CheerLight, age: number): void => {
      shown.push({ ...light, age, isStill })
    }
  const real = await original<typeof CheerLightModule>()
  return { ...real, paintCheer: take(false), paintStill: take(true) }
})
const ctx = {
  clearRect: () => undefined,
} as unknown as CanvasRenderingContext2D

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

/** 1080p, as most TVs lay a page out. */
const TV = { width: 1920, height: 1080 }
/** The card that names the singer beside a video, on a canvas that begins at
 * the video's right edge. */
const CARD = { left: 39, right: 538, top: 208 }
const SKY = { left: 0, top: 54, right: 538, bottom: CARD.top }
/** Our stage's canvas ends a little above the bottom of the screen. */
const STAGE = { width: 1920, height: 1010 }

interface Box {
  left: number
  top: number
  right: number
  bottom: number
}
/** What a TV shows for sure: 5% at each edge may be cut off. */
const SAFE: Box = { left: 96, top: 54, right: 1824, bottom: 1026 }
const box = (
  left: number,
  top: number,
  right: number,
  bottom: number,
): Box => ({ left, top, right, bottom })
/** The next line on our stage, as wide as it can get. */
const WIDEST = NEXT_LINE_SHARE * 0.9 * STAGE.width
const nextLine = (wide: number): Box =>
  box((STAGE.width - wide) / 2, 876, (STAGE.width + wide) / 2, 923)

/** Each with its words, as the page lays them out with the longest there are. */
const airs: [string, Air, Box, Box[]][] = [
  ['beside a video', airBeside(CARD), SKY, []],
  [
    'on our stage',
    airOnStage(STAGE, 1000),
    SAFE,
    [box(0, 0, 1920, 641), box(96, 738, 1824, 810), nextLine(1000)],
  ],
  [
    'on our stage, beside a long line',
    airOnStage(STAGE, WIDEST),
    SAFE,
    [box(0, 0, 1920, 641), box(96, 738, 1824, 810), nextLine(WIDEST)],
  ],
  [
    'under a score',
    airUnderScore(TV),
    SAFE,
    [
      box(836, 759, 1084, 900),
      box(453, 906, 1467, 971),
      box(453, 984, 1467, 1026),
    ],
  ],
  [
    'with a count',
    airAtCount(TV),
    SAFE,
    [
      box(675, 157, 1245, 529),
      box(836, 575, 1084, 716),
      box(499, 731, 1421, 860),
      box(407, 880, 1513, 930),
    ],
  ],
  [
    'at the end of a night',
    airAtNight(TV),
    { ...SAFE, right: 960 },
    [
      box(785, 131, 1135, 330),
      box(206, 419, 725, 802),
      box(754, 494, 1819, 889),
    ],
  ],
]
/** As far as the sparks of a light get, wherever it stands in its place. */
const ringIn = ({ reach }: Air): number => 0.93 * reach
const spotsOf = (air: Air) => air.spots.slice(0, air.most)

describe('where lights open', () => {
  it.each(airs)('%s all of one is in view', (_, air, safe) => {
    const ring = ringIn(air)
    for (const [x, y] of spotsOf(air)) {
      expect(x - ring).toBeGreaterThanOrEqual(safe.left)
      expect(x + ring).toBeLessThanOrEqual(safe.right)
      expect(y - ring).toBeGreaterThanOrEqual(safe.top)
      expect(y + ring).toBeLessThanOrEqual(safe.bottom)
    }
  })

  it.each(airs)('%s none runs into another', (_, air) => {
    spotsOf(air).forEach(([x, y], n) => {
      for (const [otherX, otherY] of air.spots.slice(n + 1, air.most))
        expect(Math.hypot(otherX - x, otherY - y)).toBeGreaterThan(
          2 * ringIn(air),
        )
    })
  })

  it.each(airs)('%s none runs into the words', (_, air, __, words) => {
    for (const [x, y] of spotsOf(air))
      for (const { left, top, right, bottom } of words) {
        const across = Math.max(left - x, x - right, 0)
        const down = Math.max(top - y, y - bottom, 0)
        expect(Math.hypot(across, down)).toBeGreaterThan(ringIn(air))
      }
  })

  it.each(airs)('%s none passes the words on its way', (_, air, __, words) => {
    const aside = 0.25 * air.reach + 0.6 * air.spark
    for (const [x, y, way] of spotsOf(air))
      for (const { left, top, right, bottom } of words) {
        const isBeside = x + aside < left || x - aside > right
        expect(isBeside || bottom < y || top > y + way).toBe(true)
      }
  })

  it.each(airs)('%s none goes up through another that is open', (_, air) => {
    const ring = ringIn(air)
    for (const [x, y, way] of spotsOf(air))
      for (const [otherX, otherY] of spotsOf(air)) {
        if (otherY <= y || Math.abs(otherX - x) > ring) continue
        expect(y + way).toBeLessThanOrEqual(otherY - ring)
      }
  })

  it('beside a video they come out from behind the card', () => {
    for (const [, y, way] of airBeside(CARD).spots)
      expect(y + way).toBeGreaterThan(CARD.top)
  })

  it('beside a long line on our stage there are the outer places only', () => {
    expect(airOnStage(STAGE, 0).most).toBe(4)
    expect(airOnStage(STAGE, 1000).most).toBe(4)
    expect(airOnStage(STAGE, WIDEST).most).toBe(2)
  })

  it('with a count they are the largest', () => {
    const [large, ...others] = [
      airAtCount(TV),
      airUnderScore(TV),
      airAtNight(TV),
      airOnStage(STAGE, 0),
      airBeside(CARD),
    ].map(ringIn)
    expect(2 * large).toBeGreaterThan(0.33 * TV.height)
    for (const other of others) expect(large).toBeGreaterThan(2 * other)
  })
})

describe('lights in the air', () => {
  const stage = airOnStage(STAGE, 0)
  const paint = (
    flight: ReturnType<typeof createFlight>,
    now: number,
    air = stage,
  ): Shown[] => {
    shown = []
    flight.paint(ctx, air, now)
    return shown
  }
  /** Which of the places a light is at, or on its way to. */
  const spotOf = ({ x, y }: CheerLight, { spots }: Air): number => {
    const far = spots.map(([left, top]) => Math.hypot(left - x, top - y))
    return far.indexOf(Math.min(...far))
  }

  beforeEach(() => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('leave one after the other, on both sides in turn, and burn out', () => {
    const flight = createFlight()
    flight.up('g1', 2, 10)
    expect(paint(flight, 10)).toHaveLength(1)
    expect(paint(flight, 10.02)).toHaveLength(1)
    const [left, right] = paint(flight, 10.2)
    expect(left.x).toBeLessThan(0.2 * STAGE.width)
    expect(right.x).toBeGreaterThan(0.8 * STAGE.width)
    expect(left.age).toBeCloseTo(0.2)
    expect(right.age).toBeCloseTo(0)
    expect(paint(flight, 11.4)).toHaveLength(2)
    expect(flight.isOver()).toBe(false)
    expect(paint(flight, 14)).toEqual([])
    expect(flight.isOver()).toBe(true)
  })

  it('have the colour of whoever sent them', () => {
    const flight = createFlight()
    flight.up('g2', 1, 10)
    const [light] = paint(flight, 10)
    expect(light.color).toEqual(GUEST_LIGHTS[1])
  })

  it('stay within their place, and come from below the screen', () => {
    for (let n = 0; n < 50; n += 1) {
      const flight = createFlight()
      flight.up('g1', 1, 10)
      const [{ x, y, reach, way, floor, drift }] = paint(flight, 10)
      expect(Math.abs(drift)).toBeLessThanOrEqual(0.25 * stage.reach)
      const [left, top] = stage.spots[0]
      const far = Math.max(Math.abs(x - left), Math.abs(y - top))
      expect(0.92 * reach + far).toBeLessThanOrEqual(ringIn(stage))
      expect(y + way).toBeGreaterThan(STAGE.height)
      expect(y + floor).toBeCloseTo(STAGE.height)
    }
  })

  it.each([
    ['up and to the left', 0],
    ['down and to the right', 1 - Number.EPSILON],
  ])('stay within it when the smallest goes furthest %s', (_, aside) => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValue(aside)
    const flight = createFlight()
    flight.up('g1', 1, 10)
    const [{ x, y, reach }] = paint(flight, 10)
    expect(reach).toBeCloseTo(0.84 * stage.reach)
    const [left, top] = stage.spots[0]
    const far = Math.max(Math.abs(x - left), Math.abs(y - top))
    expect(far).toBeGreaterThan(0.14 * stage.reach)
    expect(0.92 * reach + far).toBeLessThanOrEqual(ringIn(stage))
  })

  it('stay where they are when the screen gets smaller', () => {
    const flight = createFlight()
    flight.up('g1', 1, 10)
    const [{ x, y }] = paint(flight, 10)
    const half = { width: STAGE.width / 2, height: STAGE.height / 2 }
    const [light] = paint(flight, 11, airOnStage(half, 0))
    expect(light.x).toBeCloseTo(x / 2)
    expect(light.y).toBeCloseTo(y / 2)
  })

  it('are gone with the screen they were on', () => {
    const flight = createFlight()
    flight.up('g1', 1, 10)
    expect(paint(flight, 10)).toHaveLength(1)
    expect(paint(flight, 10.5, airAtCount(TV))).toEqual([])
  })

  it.each(airs)('%s no two are open in the same place', (_, air) => {
    const flight = createFlight()
    let most = 0
    for (let now = 10; now < 20; now += 0.02) {
      flight.up('g1', 1, now)
      const open = paint(flight, now, air).filter(({ age }) => age >= RISE)
      const spots = open.map((light) => spotOf(light, air))
      expect(new Set(spots).size).toBe(spots.length)
      expect(Math.max(-1, ...spots)).toBeLessThan(air.most)
      most = Math.max(most, spots.length)
    }
    expect(most).toBe(air.most)
  })

  it.each(airs)('%s each of six who cheer at once has one', (_, air) => {
    const flight = createFlight()
    for (let n = 1; n <= 6; n += 1) flight.up(`g${n}`, 1, 10)
    const seen = new Set<string>()
    for (let now = 10; now < 16; now += 0.02)
      for (const { color, age } of paint(flight, now, air))
        if (age > RISE + OPEN / 2) seen.add(color.join())
    expect(seen.size).toBe(6)
    expect(flight.isOver()).toBe(true)
  })

  it.each(airs)(
    '%s a light is gone before the next star is there',
    (_, air) => {
      const flight = createFlight()
      for (let now = 10; now < 20; now += 0.02) {
        flight.up('g1', 1, now)
        const all = paint(flight, now, air)
        for (const star of all) {
          if (star.age < 0.15 || star.age >= RISE) continue
          const others = all.filter(({ age }) => age > star.age)
          const old = others.filter(
            (light) => spotOf(light, air) === spotOf(star, air),
          )
          for (const { strength } of old) {
            expect(star.age).toBeLessThan(0.2)
            expect(strength).toBeLessThan(0.3)
          }
        }
      }
    },
  )

  it('make room for a line that got longer', () => {
    const flight = createFlight()
    flight.up('g1', 4, 10)
    for (let now = 10; now < 11; now += 0.02) paint(flight, now)
    expect(paint(flight, 11)).toHaveLength(4)
    const long = airOnStage(STAGE, WIDEST)
    const strengths = (now: number): number[] =>
      paint(flight, now, long).map(({ strength }) => strength)
    expect(strengths(11.02)).toEqual([1, 1, 1, 1])
    const [, , inner, other] = strengths(11.12)
    expect(inner).toBeCloseTo(0.5)
    expect(other).toBeCloseTo(0.5)
    expect(strengths(11.3)).toEqual([1, 1])
    // They don’t come back with a short one.
    expect(paint(flight, 11.32)).toHaveLength(2)
  })

  it('at the end of a night each finds its place dark', () => {
    const flight = createFlight()
    let left = 0
    let most = 0
    for (let now = 10; now < 17; now += 0.02) {
      if (left < 8 && now >= 10 + (left * ENCORE_MS) / 1000) {
        flight.up('g1', 1, now)
        left += 1
      }
      const there = paint(flight, now, airAtNight(TV))
      for (const { strength } of there) expect(strength).toBe(1)
      most = Math.max(most, there.length)
    }
    expect(most).toBe(3)
    expect(left).toBe(8)
  })

  it('are too late when there was no place for them', () => {
    const flight = createFlight()
    flight.up('g1', 5, 10)
    expect(paint(flight, 13)).toEqual([])
    expect(flight.isOver()).toBe(true)
  })

  it('only come and go for somebody who asked for less movement', () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) })
    const flight = createFlight()
    flight.up('g1', 1, 10)
    expect(paint(flight, 10).map(({ isStill }) => isStill)).toEqual([true])
  })
})

describe('on the page', () => {
  const nextFrame = vi.fn()

  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('window', {
      matchMedia: () => ({ matches: false }),
      requestAnimationFrame: nextFrame,
      setTimeout: globalThis.setTimeout,
    })
    nextFrame.mockClear()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  /** How many are open at once on our stage at most, with frames that take so
   * long, once it has noticed how long they take. */
  const mostOnStage = (frameMs: number, nextWidth = 0): number => {
    const lights = createCheerLights()
    let most = 0
    for (let ms = 0; ms < 9000; ms += frameMs) {
      lights.up('g1', 5)
      shown = []
      lights.paintOnStage(ctx, STAGE, nextWidth)
      const open = shown.filter(({ age }) => age >= RISE)
      if (ms > 4000) most = Math.max(most, open.length)
      vi.advanceTimersByTime(frameMs)
    }
    return most
  }

  it('our stage has fewer of them on a TV that can’t keep up with the song', () => {
    expect(mostOnStage(16)).toBe(4)
    expect(mostOnStage(40)).toBe(2)
  })

  it('and beside a long line', () => {
    expect(mostOnStage(16, WIDEST)).toBe(2)
  })

  it('at the end of a night they go up once, however often it is drawn', () => {
    const lights = createCheerLights()
    const fans = [
      { guestId: 'g1', guestName: 'Ana', count: 2 },
      { guestId: 'g2', guestName: 'Ben', count: 1 },
    ]
    lights.encore(fans)
    expect(vi.getTimerCount()).toBe(3)
    lights.encore(fans)
    expect(vi.getTimerCount()).toBe(3)
    vi.advanceTimersByTime(10_000)
    expect(vi.getTimerCount()).toBe(0)
    // One frame asked for, and that goes on by itself.
    expect(nextFrame).toHaveBeenCalledTimes(1)
  })

  it('at the end of a long one there are eight', () => {
    createCheerLights().encore([
      { guestId: 'g1', guestName: 'Ana', count: 400 },
      { guestId: 'g2', guestName: 'Ben', count: 1 },
    ])
    expect(vi.getTimerCount()).toBe(8)
  })
})
