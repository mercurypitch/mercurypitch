import { describe, expect, it } from 'vitest'
import { ballShell, createDice, fallenAt, glintLight, lifeOf, LIGHT, lineLight, openAt, scatterShell, } from './fireworks'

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
      expect(glintLight(kind, 0.7)).toBe(1)
      expect(glintLight(kind, 1)).toBe(0)
    }
  })

  it('never has a glint at the end of a line, which would be a drop', () => {
    for (const kind of KINDS) {
      const both = shares.map((share) =>
        Math.min(lineLight(kind, share), glintLight(kind, share)),
      )
      // A willow's glints are the smallest, and come as its long lines thin
      // out.
      expect(Math.max(...both)).toBeLessThan(kind === 'willow' ? 0.3 : 0.02)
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

describe('a voice that lets go of its stars', () => {
  const gold = { color: LIGHT.cream, later: LIGHT.gold, bright: 1 }
  const blue = { color: LIGHT.blue, later: LIGHT.violet, bright: 0.8 }
  const stars = Array.from({ length: 60 }, (_, n) => ({
    x: Math.cos(n / 9) * 0.7,
    y: Math.sin(n / 9) * 0.7,
    light: n % 3 === 0 ? blue : gold,
  }))
  const shell = scatterShell(AT, stars, 0.4)

  it('sends each off from its own place, straight outwards', () => {
    for (let n = 0; n < 60; n += 1) {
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
    expect(count(LIGHT.blue)).toBe(20)
    expect(count(LIGHT.cream)).toBe(40)
    const latest = Math.max(...shell.groups.map((group) => group.late))
    expect(latest).toBeGreaterThan(0)
    const alone = ballShell('voice', AT, [{ count: 1, color: LIGHT.blue }], 0.1)
    expect(lifeOf(shell)).toBeCloseTo(lifeOf(alone) + latest, 5)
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
