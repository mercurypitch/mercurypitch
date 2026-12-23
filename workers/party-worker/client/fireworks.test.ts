import { describe, expect, it } from 'vitest'
import type { StarLight } from './fireworks'
import { ballShell, BRUSH, createDice, fallenAt, glintLight, lifeOf, LIGHT, lineLight, openAt, paintShell, scatterShell, } from './fireworks'

const KINDS = ['flower', 'willow', 'voice'] as const
const AT = { x: 0.5, y: 0.3, size: 0.2 }

describe('a spark in the air', () => {
  it('flies fast at first, is held back, and never gets past its reach', () => {
    for (const kind of KINDS) {
      const way = [0, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2].map((t) => openAt(kind, t))
      expect(way[0]).toBe(0)
      const steps = way.slice(1).map((now, n) => now - way[n])
      expect(steps.every((step) => step > 0)).toBe(true)
      // The first tenth of a second goes further than the second.
      expect(steps[0]).toBeGreaterThan(steps[1])
      expect(way[6]).toBeLessThan(1)
    }
  })

  it('falls faster and faster, a willow’s furthest', () => {
    for (const kind of KINDS) {
      expect(fallenAt(kind, 0)).toBe(0)
      const [early, late] = [fallenAt(kind, 0.5), fallenAt(kind, 1)]
      expect(late).toBeGreaterThan(early * 2)
    }
    expect(fallenAt('willow', 2)).toBeGreaterThan(fallenAt('flower', 2))
  })

  it('has not set off before its shell opens', () => {
    expect(openAt('flower', -0.4)).toBe(0)
    expect(fallenAt('willow', -0.4)).toBe(0)
  })
})

describe('the light of a spark', () => {
  const shares = Array.from({ length: 101 }, (_, n) => n / 100)

  it('is a line first, then a few glints, then nothing', () => {
    for (const kind of KINDS) {
      expect(lineLight(kind, 0.1)).toBe(1)
      expect(glintLight(kind, 0.1)).toBe(0)
      expect(lineLight(kind, 0.7)).toBe(0)
      expect(glintLight(kind, 0.74)).toBeGreaterThan(0.9)
      expect(glintLight(kind, 1)).toBe(0)
    }
  })

  it('never has a glint at the end of a line', () => {
    for (const kind of KINDS) {
      const both = shares.map((share) =>
        Math.min(lineLight(kind, share), glintLight(kind, share)),
      )
      expect(Math.max(...both)).toBeLessThan(0.05)
    }
  })
})

describe('a shell', () => {
  const balls = [
    { count: 90, color: LIGHT.blue },
    { count: 30, color: LIGHT.gold, reach: 0.4 },
  ]

  it('opens the same way for the same seed, and another way for another', () => {
    const open = (seed: number): number[] =>
      Array.from(ballShell('flower', AT, balls, seed).sparks)
    expect(open(0.3)).toEqual(open(0.3))
    expect(open(0.3)).not.toEqual(open(0.7))
  })

  it('has no two lines right on top of each other', () => {
    const { sparks } = ballShell('flower', AT, [balls[0]], 0.7)
    const ways = Array.from({ length: 90 }, (_, n) =>
      Array.from(sparks.subarray(n * 4 + 2, n * 4 + 4)),
    )
    const twins = ways.filter(([x, y], n) =>
      ways.slice(0, n).some(([toX, toY]) => {
        const [far, other] = [Math.hypot(x, y), Math.hypot(toX, toY)]
        const isClose = Math.abs(x * toY - y * toX) < 0.012 * far * other
        return isClose && x * toX + y * toY > 0 && Math.abs(far - other) < 0.3
      }),
    )
    expect(twins.length).toBeLessThan(4)
  })

  it('is a ball within a ball, and every spark is in one group', () => {
    const { sparks, groups } = ballShell('flower', AT, balls, 0.3)
    const far = (n: number): number =>
      Math.hypot(sparks[n * 4 + 2], sparks[n * 4 + 3])
    const reach = (from: number, to: number): number =>
      Math.max(...Array.from({ length: to - from }, (_, n) => far(from + n)))
    expect(reach(0, 90)).toBeGreaterThan(0.8)
    expect(reach(0, 90)).toBeLessThanOrEqual(1.03)
    expect(reach(90, 120)).toBeLessThanOrEqual(0.42)
    const inGroups = groups.reduce<number[]>(
      (all, { from, count }) =>
        all.concat(Array.from({ length: count }, (_, n) => from + n)),
      [],
    )
    expect(inGroups).toEqual(Array.from({ length: 120 }, (_, n) => n))
  })
})

describe('a gold shell', () => {
  /** How long each spark burns, and how far it gets to the side. */
  function linesOf(
    kind: 'willow' | 'flower',
  ): { aside: number; life: number }[] {
    const balls = [{ count: 400, color: LIGHT.gold }]
    const { sparks, groups } = ballShell(kind, AT, balls, 0.6)
    const lines: { aside: number; life: number }[] = []
    for (const { from, count, life } of groups)
      for (let n = from; n < from + count; n += 1)
        lines.push({ aside: Math.abs(sparks[n * 4 + 2]), life })
    return lines
  }

  it('puts out what would fall back the way it came, and hang there', () => {
    const lines = linesOf('willow')
    const steep = lines.filter(({ aside }) => aside < 0.1)
    expect(steep.length).toBeGreaterThan(20)
    expect(steep.every(({ life }) => life === 0.5)).toBe(true)
    // Those that make an arch stay.
    const wide = lines.filter(({ aside }) => aside > 0.4)
    expect(wide.every(({ life }) => life > 0.8)).toBe(true)
  })

  it('is the only one: the others are out before anything falls', () => {
    expect(linesOf('flower').every(({ life }) => life > 0.8)).toBe(true)
  })
})

describe('a voice that lets go of its stars', () => {
  const gold: StarLight = {
    color: LIGHT.cream,
    later: LIGHT.gold,
    bright: 1,
  }
  const blue: StarLight = {
    color: LIGHT.blue,
    later: LIGHT.violet,
    bright: 0.8,
  }
  const starAt = (turn: number, light = gold) => ({
    x: Math.cos(turn) * 0.7,
    y: Math.sin(turn) * 0.7,
    light,
  })
  const stars = Array.from({ length: 60 }, (_, n) =>
    starAt(n / 9, n % 3 === 0 ? blue : gold),
  )
  const shell = scatterShell(AT, stars, 0.4)
  const countOf = ({ sparks }: typeof shell): number => sparks.length / 4

  it('sends each off from its own place, straight outwards', () => {
    expect(countOf(shell)).toBeGreaterThanOrEqual(60)
    for (let n = 0; n < countOf(shell); n += 1) {
      const [x, y, alongX, alongY] = shell.sparks.subarray(n * 4, n * 4 + 4)
      expect(Math.hypot(x, y)).toBeCloseTo(0.7, 5)
      // Along the line from the middle through the star, and away from it.
      expect(x * alongY - y * alongX).toBeCloseTo(0, 5)
      expect(x * alongX + y * alongY).toBeGreaterThan(0)
    }
  })

  it('keeps their colours, and lasts until the last one is out', () => {
    const count = (color: unknown): number =>
      shell.groups
        .filter((group) => group.color === color)
        .reduce((sum, group) => sum + group.count, 0)
    expect(count(LIGHT.blue)).toBeGreaterThanOrEqual(20)
    expect(count(LIGHT.cream)).toBeGreaterThanOrEqual(40)
    expect(count(LIGHT.blue) + count(LIGHT.cream)).toBe(countOf(shell))
    const latest = Math.max(...shell.groups.map((group) => group.late))
    expect(latest).toBeGreaterThan(0)
    const alone = ballShell('voice', AT, [{ count: 1, color: LIGHT.blue }], 0.1)
    expect(lifeOf(shell)).toBeCloseTo(lifeOf(alone) + latest, 5)
  })

  it('goes all the way round, whatever is left out of it', () => {
    // A quarter of the circle without a note, and as much of it as a phone or
    // the slowest TV draws.
    const some = stars.map((_, n) => starAt((n / 60) * 1.5 * Math.PI))
    const { sparks, groups } = scatterShell(AT, some, 0.8)
    for (const detail of [1, 0.6, 0.4]) {
      const around = Array<number>(12).fill(0)
      for (const { from, count } of groups)
        for (let n = from; n < from + Math.ceil(count * detail); n += 1) {
          const turn = Math.atan2(sparks[n * 4 + 1], sparks[n * 4]) / Math.PI
          around[Math.floor(((turn + 2) % 2) * 6)] += 1
        }
      expect(Math.min(...around), `${detail}`).toBeGreaterThanOrEqual(3)
    }
  })

  it('has nothing to let go of where nobody was heard', () => {
    expect(countOf(scatterShell(AT, [], 0.4))).toBe(0)
  })
})

describe('the painting of a voice’s lines', () => {
  const light = { color: LIGHT.gold, later: LIGHT.gold, bright: 1 }
  const shell = scatterShell(AT, [{ x: 0.5, y: 0, light }], 0.4)
  const [first] = shell.groups

  /** How wide each stroke is that the first of its groups takes. */
  function strokesOf(age: number): number[] {
    const widths: number[] = []
    const nothing = (): void => undefined
    const ctx = {
      lineWidth: 0,
      beginPath: nothing,
      moveTo: nothing,
      lineTo: nothing,
      stroke(): void {
        widths.push(this.lineWidth)
      },
    }
    const sky = { scale: 1080, detail: 1, grain: 1, brush: BRUSH }
    paintShell(
      { ...sky, ctx: ctx as unknown as CanvasRenderingContext2D },
      { ...shell, groups: [first] },
      age,
    )
    return widths
  }

  it('thins out towards both ends', () => {
    for (const age of [0.3, 0.35, 0.4]) {
      // The glow comes first, and is wider than any line.
      const lines = strokesOf(age).filter((width) => width < 3)
      const widest = Math.max(...lines)
      expect(lines.length).toBeGreaterThan(4)
      expect(lines[0]).toBeLessThan(0.8 * widest)
      expect(lines[lines.length - 1]).toBeLessThan(0.6 * widest)
    }
  })

  it('takes few strokes, because a slow TV pays for every one', () => {
    // Two layers of glow, each in fewer pieces than the line.
    for (let age = 0.05; age < 0.5; age += 0.05)
      expect(strokesOf(age).length).toBeLessThanOrEqual(7 + 2 * 3)
  })
})

describe('the dice', () => {
  it('fall between 0 and 1, and spread out', () => {
    const dice = createDice(0.123)
    const thrown = Array.from({ length: 2000 }, dice)
    expect(Math.min(...thrown)).toBeGreaterThan(0)
    expect(Math.max(...thrown)).toBeLessThanOrEqual(1)
    const middle = thrown.reduce((sum, one) => sum + one, 0) / thrown.length
    expect(middle).toBeGreaterThan(0.47)
    expect(middle).toBeLessThan(0.53)
  })
})
