import { describe, expect, it } from 'vitest'
import { lifeOf } from './fireworks'
import type { Scene } from './score-show'
import { ANYONE, COUNT_SEC, cuesFor, planShow, scoreMs, spotsFor, } from './score-show'

const TV = { orb: { x: 0.89, y: 0.36, width: 0.37 }, wide: 16 / 9, reach: 0.9 }
const CARD = { orb: { x: 0.3, y: 0.36, width: 0.37 }, wide: 1.2, reach: 0.9 }
const FACES = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']

function plan(
  score: number,
  scene: Scene = 'score',
  faces: readonly string[] | null = FACES,
) {
  const spots = spotsFor(scene, scene === 'card' ? CARD : TV)
  return planShow(spots, cuesFor(scene, score), { faces, seed: 0.4 })
}

function endOf({ shells, faces }: ReturnType<typeof plan>): number {
  return Math.max(
    ...shells.map(({ opensAt, shell }) => opensAt + lifeOf(shell)),
    ...faces.map(({ from, lasts }) => from + lasts),
  )
}

describe('the show after a song', () => {
  it('grows with the score', () => {
    const shells = [0, 45, 50, 69, 70, 80, 90, 99, 100].map(
      (score) => plan(score).shells.length,
    )
    expect(shells).toEqual([0, 0, 1, 1, 2, 4, 6, 6, 12])
  })

  it('brings a portrait or two for every score, and four for a great one', () => {
    const faces = (score: number): number => plan(score).faces.length
    expect([0, 45, 55, 72, 85].map(faces)).toEqual([2, 2, 2, 2, 2])
    expect([90, 100].map(faces)).toEqual([4, 4])
  })

  it('lights a portrait with the shell that opens over it', () => {
    const { shells, faces } = plan(94)
    for (const face of faces) {
      const lit = shells.find(({ opensAt }) => opensAt === face.from)
      expect(lit).toBeDefined()
      if (lit === undefined) continue
      expect(Math.abs(lit.shell.x - face.spot.x)).toBeLessThan(0.05)
      expect(lit.shell.y).toBeLessThan(face.spot.y)
    }
    // Without a shell there is no flash either.
    expect(plan(40).faces.every((face) => !face.flash)).toBe(true)
  })

  it('takes the portraits in their order, and none twice', () => {
    const names = (faces: readonly string[] | null): string[] =>
      plan(100, 'score', faces).faces.map((face) => face.name)
    expect(names(FACES)).toEqual(FACES.slice(0, 4))
    expect(names(['me', 'one', 'me', 'one', 'two'])).toEqual([
      'me',
      'one',
      'two',
    ])
    expect(names([])).toEqual([])
    const anyone = names(null)
    expect(new Set(anyone).size).toBe(4)
    expect(anyone.every((name) => ANYONE.includes(name))).toBe(true)
  })

  it('starts when the number has landed, and is over before the card goes', () => {
    for (const score of [0, 45, 50, 72, 84, 90, 94, 100]) {
      const show = plan(score)
      for (const { opensAt } of show.shells)
        expect(opensAt).toBeGreaterThan(COUNT_SEC)
      expect(endOf(show), `${score}`).toBeLessThanOrEqual(scoreMs(score) / 1000)
    }
  })

  it('leaves the orb and its voice alone', () => {
    const [left, right] = spotsFor('score', TV)
    const voice = TV.orb.width * TV.reach
    expect(left.x).toBeLessThan(TV.orb.x - voice)
    expect(right.x).toBeGreaterThan(TV.orb.x + voice)
  })
})

describe('the other shows', () => {
  it('ends the night in some twelve seconds, whatever its best score', () => {
    const night = plan(30, 'night')
    expect(night.shells.length).toBe(plan(100, 'night').shells.length)
    expect(endOf(night)).toBeGreaterThan(11)
    expect(endOf(night)).toBeLessThan(14)
    // Only behind the songs, where there is room for one.
    expect(new Set(night.faces.map((face) => face.spot.x)).size).toBe(1)
  })

  it('has one portrait at a time on a phone, and none at its good night', () => {
    const { faces } = plan(94, 'card')
    expect(faces).toHaveLength(2)
    expect(faces[1].from).toBeGreaterThanOrEqual(faces[0].from + faces[0].lasts)
    expect(plan(30, 'card').faces).toHaveLength(1)
    expect(plan(94, 'best').faces).toHaveLength(0)
  })
})
