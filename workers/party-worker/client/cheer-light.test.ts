// ============================================================
// Party cheer light — what a cheer looks like on its way
// ============================================================
//
// No canvas in node, so a stand-in notes down what is drawn. It must never look
// like a drop, a flower, an eye or a germ: pictures are never stretched, the
// sparks behind it stay apart, its streaks are few and have no heads, its middle
// is the brightest while they fly and dark when the ring is there, and the ring
// is as uneven as a voice.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CheerLight, Note, RingStar } from './cheer-light'
import { HIGHEST, lineOf, LOWEST, OPEN, paintCheer, RISE, SONGS, starsOf, voiceOf, } from './cheer-light'
import { GUEST_LIGHTS } from './guest-light'
import { ARC } from './voice-corona'

const [PINK] = GUEST_LIGHTS
const TURN = 2 * Math.PI
const round = Array.from({ length: 360 }, (_, n) => (TURN * n) / 360)
const each = SONGS.map((song, n) => [song.join(), n] as const)

const notesOf = (which: number): Note[] =>
  voiceOf(which).reduce<Note[]>((all, phrase) => all.concat(phrase), [])

/** How far out a ring is in a direction. Between two notes it's on its way. */
function outAt(which: number, turn: number): number {
  const notes = notesOf(which)
  const n = notes.findIndex(({ to }) => turn <= to)
  const note = notes[n === -1 ? 0 : n]
  const before = notes[(n === -1 ? notes.length : n) - 1] ?? notes.slice(-1)[0]
  if (n !== -1 && turn >= note.from) return note.out
  const from = n === 0 ? before.to - TURN : before.to
  const to = n === -1 ? note.from + TURN : note.from
  return before.out + ((note.out - before.out) * (turn - from)) / (to - from)
}

describe('a voice nobody sang', () => {
  it('goes round as far out as one round a score', () => {
    // An orb is 1 wide there, and its light ends at 0.9 (voice-corona.ts).
    expect(LOWEST).toBeCloseTo(0.585 / 0.9, 2)
    expect(HIGHEST).toBeCloseTo(0.83 / 0.9, 2)
    expect(ARC.lowest).toBeLessThan(ARC.highest)
  })

  it.each(each)(
    '%s sings four phrases, and breathes in between',
    (_, which) => {
      const voice = voiceOf(which)
      expect(voice).toHaveLength(4)
      voice.forEach((phrase, n) => {
        expect(phrase.length).toBeGreaterThanOrEqual(3)
        const next = n === 3 ? voice[0][0].from + TURN : voice[n + 1][0].from
        expect(next - phrase[phrase.length - 1].to).toBeGreaterThan(TURN / 30)
      })
    },
  )

  it.each(each)(
    '%s goes from note to note in steps one can see',
    (_, which) => {
      for (const phrase of voiceOf(which))
        phrase.slice(1).forEach(({ out, from }, n) => {
          const step = Math.abs(out - phrase[n].out)
          expect(step).toBeGreaterThan(0.06)
          expect(step).toBeLessThan(0.2)
          // Steep, as a voice goes.
          expect(from - phrase[n].to).toBeLessThan(TURN / 80)
        })
    },
  )

  it.each(each)('%s is no flower and no cog', (_, which) => {
    const power = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((lobes) => {
      const sum = (part: (angle: number) => number): number =>
        round.reduce(
          (all, turn) => all + outAt(which, turn) * part(lobes * turn),
          0,
        )
      return sum(Math.cos) ** 2 + sum(Math.sin) ** 2
    })
    const all = power.reduce((sum, one) => sum + one, 0)
    expect(Math.max(...power) / all).toBeLessThan(0.4)
    const longs = notesOf(which).map(({ from, to }) => to - from)
    expect(Math.max(...longs) / Math.min(...longs)).toBeGreaterThan(2)
  })

  it('is another one for each of the colours', () => {
    const shapes = GUEST_LIGHTS.map((_, n) =>
      round.map((turn) => outAt(n, turn).toFixed(2)).join(),
    )
    expect(new Set(shapes).size).toBe(GUEST_LIGHTS.length)
  })
})

describe('the stars of its ring', () => {
  const apart = (one: RingStar, other: RingStar): number =>
    Math.hypot(
      one.out * Math.cos(one.turn) - other.out * Math.cos(other.turn),
      one.out * Math.sin(one.turn) - other.out * Math.sin(other.turn),
    )

  it.each(each)('%s can be told from each other', (_, which) => {
    const stars = starsOf(which)
    expect(stars.length).toBeGreaterThan(25)
    expect(stars.length).toBeLessThan(50)
    stars.forEach((star, n) => {
      const next = stars[(n + 1) % stars.length]
      expect(apart(star, next)).toBeGreaterThan(1.2 * (star.size + next.size))
    })
  })

  it.each(each)('%s are the largest where a note is held', (_, which) => {
    const [stars, held] = [
      starsOf(which),
      notesOf(which).filter(({ weight }) => weight === 1),
    ]
    const bright = stars.filter(({ isBright }) => isBright)
    expect(bright.map(({ turn }) => turn.toFixed(4))).toEqual(
      held.map(({ from, to }) => ((from + to) / 2).toFixed(4)),
    )
    expect(bright.length).toBeGreaterThanOrEqual(4)
    const others = stars.filter(({ isBright }) => !isBright)
    expect(Math.min(...bright.map(({ size }) => size))).toBeGreaterThan(
      Math.max(...others.map(({ size }) => size)),
    )
  })
})

describe('the line under them', () => {
  type Point = readonly [turn: number, out: number]
  const pointsOf = (which: number): Point[] =>
    lineOf(which).reduce<Point[]>((all, { points }) => all.concat(points), [])

  it.each(each)('%s goes once round, without a gap', (_, which) => {
    const points = pointsOf(which)
    const [first, last] = [points[0], points[points.length - 1]]
    expect(last[0] - first[0]).toBeCloseTo(TURN)
    expect(last[1]).toBeCloseTo(first[1])
    points.slice(1).forEach(([turn, out], n) => {
      expect(turn).toBeGreaterThanOrEqual(points[n][0])
      expect(Math.abs(out - points[n][1])).toBeLessThan(0.04)
    })
  })

  it.each(each)('%s goes round its corners', (_, which) => {
    const points = pointsOf(which)
      .filter(([turn], n, all) => n === 0 || turn - all[n - 1][0] > 1e-9)
      .map(([turn, out]) => [out * Math.cos(turn), out * Math.sin(turn)])
    const ways = points
      .slice(1)
      .map(([x, y], n) => Math.atan2(y - points[n][1], x - points[n][0]))
    ways.slice(1).forEach((way, n) => {
      const bend = Math.abs(way - ways[n])
      expect(Math.min(bend, TURN - bend)).toBeLessThan(TURN / 12)
    })
  })

  it.each(each)('%s has all the stars on it', (_, which) => {
    const points = pointsOf(which)
    for (const { turn, out } of starsOf(which)) {
      const n = points.findIndex(([at]) => at >= turn)
      const near = n === -1 ? points[0] : points[n]
      expect(Math.abs(near[1] - out)).toBeLessThan(0.015)
    }
  })

  it.each(each)('%s is weaker over the four breaths', (_, which) => {
    expect(lineOf(which).filter(({ isBreath }) => isBreath)).toHaveLength(4)
  })
})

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
  /** How far the ring is turned, and -1 for one that is mirrored first. */
  let [spin, flip] = [0, 1]
  const ctx = {
    globalAlpha: 1,
    lineWidth: 1,
    lineCap: 'butt',
    strokeStyle: {} as Pick<Streaks, 'foot' | 'tip' | 'colors'>,
    save: () => undefined,
    restore: () => undefined,
    translate: () => undefined,
    rotate: (angle: number) => (spin = angle),
    scale: (across: number) => (flip = across),
    beginPath: () => undefined,
    moveTo: () => undefined,
    lineTo: (x: number, y: number) => ends.push([x, y]),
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
      const middle = { x: x + width / 2, y: y + height / 2 }
      stamps.push({ from, ...middle, width, height, strength })
    },
  }
  const SPARK = 14
  const at = (age: number, some: Partial<CheerLight> = {}): Stamp[] => {
    stamps = []
    streaks = []
    ends = []
    flip = 1
    const light = {
      color: PINK,
      voice: 0,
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
    paintCheer(ctx as unknown as CanvasRenderingContext2D, light, age)
    return stamps
  }
  const ages = (from: number, to: number): number[] =>
    Array.from({ length: 30 }, (_, n) => from + ((to - from) * n) / 30)
  /** The ball of light it opens with, a soft one (fireworks.ts), */
  const heart = (all: Stamp[]): Stamp[] =>
    all.filter(({ from, x, y }) => from === 128 && x === 0 && y === 0)
  /** and its ring, for so much reach. */
  const ring = (all: Stamp[]): Stamp[] => all.filter(({ from }) => from === 416)

  beforeEach(() => {
    vi.stubGlobal('document', {
      createElement: () => ({ getContext: () => null }),
    })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('opens to a ring that stays for a while', () => {
    for (const age of ages(RISE + 0.2, RISE + 1))
      expect(ring(at(age))).toHaveLength(1)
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

  it('has a streak to every other star of its ring, and none beyond it', () => {
    const all = starsOf(0)
    const outs = (list: readonly number[]): number[] =>
      [...list].sort((one, other) => one - other)
    const stars = outs(all.filter((_, n) => n % 2 === 1).map(({ out }) => out))
    const grown = ages(RISE + 0.01, RISE + 0.1).map((age) => {
      at(age)
      const far = ends.map(([x, y]) => Math.hypot(x, y) / 100)
      const share = Math.max(...far) / Math.max(...stars)
      expect(far).toHaveLength(Math.floor(all.length / 2))
      outs(far).forEach((out, n) => {
        expect(out / share).toBeCloseTo(stars[n], 5)
      })
      return share
    })
    expect(grown[0]).toBeLessThan(0.3)
    expect(grown[grown.length - 1]).toBeGreaterThan(0.65)
    grown.slice(1).forEach((share, n) => {
      expect(share).toBeGreaterThan(grown[n])
    })
  })

  it('has a ring that opens on from where its streaks went out', () => {
    at(RISE + 0.1)
    const far = Math.max(...ends.map(([x, y]) => Math.hypot(x, y)))
    const share = far / 100 / HIGHEST
    const opens = ages(RISE + 0.12, RISE + 0.4).map(
      (age) => ring(at(age))[0].width / 200,
    )
    expect(opens[0]).toBeGreaterThan(share)
    expect(opens[0]).toBeLessThan(share + 0.1)
    opens.slice(1).forEach((width, n) => {
      expect(width).toBeGreaterThanOrEqual(opens[n])
    })
    expect(opens[opens.length - 1]).toBeCloseTo(1)
  })

  it.each(each)('%s has no streaks that melt into petals', (_, voice) => {
    at(RISE + 0.05, { voice })
    const ways = ends
      .map(([x, y]) => Math.atan2(y, x))
      .sort((one, other) => one - other)
    const [{ wide }] = streaks
    ways.forEach((way, n) => {
      const next = n + 1 < ways.length ? ways[n + 1] : ways[0] + TURN
      // Where they come out of the light in the middle.
      expect(20 * (next - way)).toBeGreaterThan(2 * wide)
    })
  })

  /** How strong its ball of light, its streaks and its ring are. */
  const partsAt = (age: number): Record<'ball' | 'streak' | 'star', number> => {
    const most = (all: readonly { strength: number }[]): number =>
      Math.max(0, ...all.map(({ strength }) => strength))
    const all = at(age)
    return {
      ball: most(heart(all)),
      streak: most(streaks),
      star: most(ring(all)),
    }
  }

  it('is the brightest in the middle while its streaks fly', () => {
    for (const age of ages(RISE + 0.001, RISE + 0.12)) {
      const { ball, streak } = partsAt(age)
      // Without it they'd be the iris of an eye.
      if (streak > 0.3) expect(ball).toBeGreaterThan(0.5 * streak)
    }
  })

  it('has nothing left of its burst when its ring shows', () => {
    for (let age = RISE; age < RISE + OPEN; age += 0.002) {
      const { ball, streak, star } = partsAt(age)
      // Together they are an egg cell.
      expect(Math.min(star, Math.max(ball, streak))).toBeLessThan(0.05)
    }
    expect(partsAt(RISE + 0.08).star).toBe(0)
    expect(partsAt(RISE + 0.12)).toMatchObject({ ball: 0, streak: 0 })
    expect(partsAt(RISE + 1).star).toBe(1)
  })

  it('is not dark in between for more than two pictures of sixty', () => {
    const lit = Array.from({ length: 60 }, (_, n) => {
      const { ball, streak, star } = partsAt(RISE + n / 60)
      return ball + streak + star > 0.2
    })
    expect(lit.filter((isLit) => !isLit).length).toBeLessThanOrEqual(2)
  })

  it('has a glint on every bright star of its ring, and they twinkle', () => {
    const bright = starsOf(0).filter(({ isBright }) => isBright)
    const mirrored = new Set<number>()
    const seen = ages(RISE + 0.4, RISE + 1).map((age, n) => {
      const glints = at(age, { seed: n / 30 }).filter(({ from }) => from === 64)
      mirrored.add(flip)
      expect(glints).toHaveLength(bright.length)
      glints.forEach(({ x, y }, one) => {
        const { turn, out } = bright[one]
        const [across, down] = [flip * Math.cos(turn), Math.sin(turn)]
        const [cos, sin] = [Math.cos(spin), Math.sin(spin)]
        expect(x).toBeCloseTo(100 * out * (across * cos - down * sin), 5)
        expect(y).toBeCloseTo(100 * out * (across * sin + down * cos), 5)
      })
      return glints.map(({ strength }) => strength)
    })
    expect(mirrored.size).toBe(2)
    bright.forEach((_, n) => {
      const strengths = seen.map((glints) => glints[n])
      expect(Math.min(...strengths)).toBeGreaterThan(0.3)
      expect(Math.max(...strengths) - Math.min(...strengths)).toBeGreaterThan(
        0.3,
      )
    })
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
    for (const age of ages(RISE, RISE + OPEN))
      for (const { x, y, width } of at(age))
        if (width > 40) expect(Math.hypot(x, y) + width / 2).toBeLessThan(101)
  })

  it('is nothing before it leaves and after it went out', () => {
    expect(at(-0.1)).toEqual([])
    expect(at(RISE + OPEN)).toEqual([])
    expect(at(RISE + OPEN + 5)).toEqual([])
  })
})
