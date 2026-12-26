// ============================================================
// Party cheer light — what a cheer looks like on its way
// ============================================================
//
// No canvas in node, so a stand-in notes down what is drawn. It must never look
// like a drop, a flower or an eye: pictures are never stretched, the sparks
// behind it stay apart, its streaks are few and have no heads, its middle is
// the brightest while they come out of it. And it is one firework: from the
// burst to its last spark it never gets dark in between.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CheerLight } from './cheer-light'
import { FURTHEST, OPEN, paintCheer, paintStill, RISE, sparksOf, } from './cheer-light'
import { GUEST_LIGHTS } from './guest-light'

const [PINK] = GUEST_LIGHTS
const TURN = 2 * Math.PI
const SEEDS = [0, 0.13, 0.4, 0.77, 0.99]

describe('a cheer on its way', () => {
  interface Stamp {
    /** How wide the picture is that is drawn there. */
    from: number
    x: number
    y: number
    width: number
    height: number
    strength: number
  }
  /** The streaks of one speed. */
  interface Streaks {
    foot: number
    tip: number
    colors: [at: number, color: string][]
    wide: number
    cap: string
    strength: number
  }
  let stamps: Stamp[] = []
  let streaks: Streaks[] = []
  /** Where the streaks end. */
  let ends: [x: number, y: number][] = []
  /** How far down the canvas is moved, */
  let down = 0
  let strokes = 0
  const ctx = {
    globalAlpha: 1,
    lineWidth: 1,
    lineCap: 'butt',
    strokeStyle: {} as Pick<Streaks, 'foot' | 'tip' | 'colors'>,
    save: () => undefined,
    restore: () => undefined,
    translate: (_: number, y: number) => (down += y),
    beginPath: () => undefined,
    moveTo: () => undefined,
    lineTo: (x: number, y: number) => ends.push([x, y + down]),
    createRadialGradient(...ends: number[]) {
      const colors: Streaks['colors'] = []
      return {
        foot: ends[2],
        tip: ends[5],
        colors,
        addColorStop: (at: number, color: string) => colors.push([at, color]),
      }
    },
    stroke() {
      const { foot, tip, colors } = this.strokeStyle
      const [wide, cap, strength] = [
        this.lineWidth,
        this.lineCap,
        this.globalAlpha,
      ]
      strokes += 1
      streaks.push({ foot, tip, colors, wide, cap, strength })
    },
    drawImage(
      image: { width: number },
      x: number,
      y: number,
      width: number,
      height: number,
    ) {
      const [from, strength] = [image.width, this.globalAlpha]
      const middle = { x: x + width / 2, y: y + height / 2 + down }
      stamps.push({ from, ...middle, width, height, strength })
    },
  }
  const SPARK = 14
  const at = (
    age: number,
    some: Partial<CheerLight> = {},
    paint = paintCheer,
  ): Stamp[] => {
    stamps = []
    streaks = []
    ends = []
    down = 0
    strokes = 0
    const light = {
      color: PINK,
      x: 0,
      y: 0,
      reach: 100,
      way: 300,
      drift: 40,
      spark: SPARK,
      floor: 1000,
      strength: 1,
      seed: 0.4,
      ...some,
    }
    paint(ctx as unknown as CanvasRenderingContext2D, light, age)
    return stamps
  }
  const ages = (from: number, to: number): number[] =>
    Array.from({ length: 30 }, (_, n) => from + ((to - from) * n) / 30)
  /** The ball of light it opens with, a soft one (fireworks.ts), */
  const heart = (all: Stamp[]): Stamp[] =>
    all.filter(({ from, x }) => from === 128 && x === 0)
  /** and what glitters where a streak was. */
  const grains = (all: Stamp[]): Stamp[] =>
    all.filter(({ from }) => from === 32)
  const most = (all: readonly { strength: number }[]): number =>
    Math.max(0, ...all.map(({ strength }) => strength))

  beforeEach(() => {
    vi.stubGlobal('document', {
      createElement: () => ({ getContext: () => null }),
    })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('is made of round pictures only', () => {
    for (const age of ages(0, RISE + OPEN))
      for (const { width, height } of at(age)) expect(width).toBe(height)
  })

  it('keeps its sparks apart from it and from each other on the way up', () => {
    for (const age of ages(0.1, RISE)) {
      const [star] = at(age).filter(({ width }) => width === 2 * 1.5 * SPARK)
      const behind = stamps.filter(({ width }) => width < 1.1 * SPARK)
      let above = star.y
      for (const { y, strength } of behind) {
        expect(y).toBeGreaterThan(above)
        // One that catches up with it has gone out by then: it would be a tail.
        if (strength > 0.4) expect(y - star.y).toBeGreaterThan(1.4 * SPARK)
        above = y
      }
    }
  })

  it('has a spark or two behind it until it opens', () => {
    for (const age of ages(0.3, RISE)) {
      const lit = at(age).filter(
        ({ width, strength }) => width < 1.1 * SPARK && strength > 0.3,
      )
      expect(lit.length).toBeGreaterThanOrEqual(2)
    }
  })

  it('comes into the picture bit by bit, where that ends', () => {
    const floor = 6 * SPARK
    let most = 0
    for (const age of ages(0, RISE))
      for (const { y, strength } of at(age, { floor })) {
        expect(y).toBeLessThan(floor)
        // Its rays still stand out of the picture.
        if (floor - y < 1.3 * SPARK) expect(strength).toBeLessThan(0.55)
        most = Math.max(most, strength)
      }
    expect(most).toBe(1)
  })

  it('bursts into streaks without heads, as wide all the way', () => {
    const widths = new Set<number>()
    for (const age of ages(RISE + 0.01, RISE + 0.1)) {
      at(age)
      expect(streaks.length).toBeGreaterThan(0)
      for (const { foot, tip, colors, wide, cap } of streaks) {
        widths.add(wide)
        expect(cap).toBe('butt')
        expect(foot).toBeLessThan(tip)
        // Thin at both ends.
        const [first, last] = [colors[0], colors[colors.length - 1]]
        expect([first[0], last[0]]).toEqual([0, 1])
        for (const [, color] of [first, last])
          expect(color).toMatch(/^rgba\(.*,0\)$/)
      }
    }
    expect(widths.size).toBe(1)
  })

  it('flies fast at first, slows down in the air and sinks', () => {
    /** How far its furthest spark is. */
    const out = [0.02, 0.12, 0.3, 0.6].map((age) => {
      const all = grains(at(RISE + age)).map(({ x, y }) => [x, y])
      return Math.max(...all.concat(ends).map(([x, y]) => Math.hypot(x, y)))
    })
    expect(out[0]).toBeLessThan(20)
    expect(out[1] - out[0]).toBeGreaterThan(out[2] - out[1])
    expect(out[3] - out[2]).toBeLessThan(15)
    expect(out[3]).toBeGreaterThan(70)
    const [early, late] = [0.4, 0.5].map((age) => {
      const all = grains(at(RISE + age))
      expect(all).toHaveLength(24)
      return all.reduce((sum, { y }) => sum + y, 0) / all.length
    })
    expect(late - early).toBeGreaterThan(1)
  })

  it('is one firework: never dark between its burst and its last spark', () => {
    const lights = Array.from({ length: 36 }, (_, n) => {
      const all = at(RISE + n / 60)
      return Math.max(most(heart(all)), most(streaks), most(grains(all)))
    })
    // For 0.6 seconds, and then the last few.
    lights.slice(0, 27).forEach((light, n) => {
      expect(light, `${n} of 60`).toBeGreaterThan(0.45)
    })
    lights.forEach((light, n) => {
      expect(light, `${n} of 60`).toBeGreaterThan(0.12)
    })
  })

  it('has no bright head on a bright streak', () => {
    for (let age = RISE; age < RISE + OPEN; age += 0.005) {
      const glitter = most(grains(at(age)))
      expect(Math.min(glitter, most(streaks))).toBeLessThan(0.6)
    }
  })

  it('is the brightest in the middle while its streaks leave that', () => {
    for (const age of ages(RISE + 0.001, RISE + 0.08))
      // Without it they'd be the iris of an eye.
      expect(most(heart(at(age)))).toBeGreaterThan(0.5)
  })

  it('goes out bit by bit: the sparks don’t end together', () => {
    const lit = (age: number): number =>
      grains(at(age)).filter(({ strength }) => strength > 0.1).length
    const [early, late] = [lit(RISE + 0.35), lit(RISE + 0.62)]
    expect(early).toBeGreaterThan(20)
    expect(late).toBeGreaterThan(0)
    expect(late).toBeLessThan(0.7 * early)
  })

  it.each(SEEDS)(
    'with the seed %s has no streaks that melt into petals',
    (seed) => {
      for (const shell of sparksOf(seed)) {
        const ways = shell
          .map(({ turn }) => turn % TURN)
          .sort((one, other) => one - other)
        ways.forEach((way, n) => {
          const next = n + 1 < ways.length ? ways[n + 1] : ways[0] + TURN
          expect(next - way).toBeGreaterThan((0.4 * TURN) / ways.length)
          // And none is missing.
          expect(next - way).toBeLessThan((1.6 * TURN) / ways.length)
        })
      }
    },
  )

  it('is another one each time', () => {
    const all = SEEDS.map((seed) => JSON.stringify(sparksOf(seed)))
    expect(new Set(all).size).toBe(SEEDS.length)
    expect(sparksOf(0.4)).toEqual(sparksOf(0.4))
  })

  it('takes few strokes, because a slow TV pays for every one', () => {
    for (const age of ages(RISE, RISE + OPEN)) {
      expect(at(age).length).toBeLessThanOrEqual(26)
      expect(strokes).toBeLessThanOrEqual(3)
    }
  })

  it('comes and goes in its place for whoever asked for less movement', () => {
    const places = new Set<string>()
    const lit = ages(0, RISE + OPEN).map((age) => {
      const all = grains(at(age, {}, paintStill))
      if (all.length > 0)
        places.add(
          all.map(({ x, y }) => `${x.toFixed(3)} ${y.toFixed(3)}`).join(),
        )
      return Math.max(most(all), most(streaks))
    })
    expect(places.size).toBe(1)
    expect(lit[0]).toBe(0)
    expect(Math.max(...lit)).toBeGreaterThan(0.5)
    expect(lit[29]).toBeLessThan(0.05)
  })

  it('goes as a whole when it has to make room', () => {
    for (const age of ages(0, RISE + OPEN)) {
      const [full, half] = [at(age), at(age, { strength: 0.5 })].map((all) =>
        Math.max(0, ...all.map(({ strength }) => strength)),
      )
      expect(half).toBeLessThanOrEqual(0.5)
      if (full > 0.1) expect(half).toBeGreaterThan(0.3 * full)
      for (const { strength } of streaks)
        expect(strength).toBeLessThanOrEqual(0.5)
    }
  })

  it('never reaches further than it may', () => {
    for (const seed of SEEDS)
      for (const age of ages(RISE, RISE + OPEN)) {
        const all = grains(at(age, { seed })).map(({ x, y }) => [x, y])
        for (const [x, y] of all.concat(ends))
          expect(Math.hypot(x, y)).toBeLessThanOrEqual(100 * FURTHEST)
      }
  })

  it('is nothing before it leaves and after it went out', () => {
    expect(at(-0.1)).toEqual([])
    expect(at(RISE + OPEN)).toEqual([])
    expect(at(RISE + OPEN + 5)).toEqual([])
  })
})
