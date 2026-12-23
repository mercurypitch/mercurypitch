import { describe, expect, it } from 'vitest'
import { lifeOf } from './fireworks'
import type { Scene } from './score-show'
import { ANYONE, COUNT_SEC, planShow, programmeFor, scoreMs, spotsFor, } from './score-show'

const TV = { orb: { x: 0.89, y: 0.36, width: 0.37 }, wide: 16 / 9, reach: 0.9 }
const CARD = { orb: { x: 0.3, y: 0.36, width: 0.37 }, wide: 1.2, reach: 0.9 }
const FACES = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']

function plan(
  score: number,
  scene: Scene = 'score',
  faces: readonly string[] | null = FACES,
) {
  const spots = spotsFor(scene, scene === 'card' ? CARD : TV)
  return planShow(spots, programmeFor(scene, score), {
    faces,
    score,
    seed: 0.4,
  })
}
type Plan = ReturnType<typeof plan>

const namesOf = ({ faces }: Plan): string[] => faces.map(({ name }) => name)

function endOf({ shells, faces }: Plan): number {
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
    expect(shells).toEqual([0, 0, 1, 1, 2, 4, 6, 6, 4])
    // After all the notes the last to open is the voice, a second time.
    const again = [0, 90, 99, 100].map(
      (score) => programmeFor('score', score).again !== undefined,
    )
    expect(again).toEqual([false, false, false, true])
  })

  it('brings two portraits for every score, and four for a great one', () => {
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
    expect(plan(94).faces.some(({ soft }) => soft)).toBe(false)
    expect(plan(40).faces.every(({ soft }) => soft)).toBe(true)
  })

  it('opens the others beside a head, and not behind it', () => {
    for (const [score, scene] of [
      [85, 'score'],
      [94, 'score'],
      [94, 'card'],
      [94, 'night'],
    ] as const) {
      const { shells, faces } = plan(score, scene)
      const lit = faces.map(({ from }) => from)
      // The one right behind the orb has a test of its own.
      const others = shells.filter(
        ({ opensAt, shell }) =>
          lit.indexOf(opensAt) < 0 && shell.x !== TV.orb.x,
      )
      expect(others.length).toBeGreaterThan(0)
      for (const { shell } of others) {
        for (const { spot } of faces)
          expect(Math.abs(shell.x - spot.x)).toBeGreaterThan(0.15 * spot.size)
        // And not half of it over the top edge.
        expect(shell.y).toBeGreaterThan(shell.size / 2)
      }
    }
  })

  it('lights up again whoever is still there when another opens', () => {
    const { shells, faces } = plan(94)
    // The first two are gone by then. Beside each of the others opens one more.
    expect(faces.map(({ again }) => again.length)).toEqual([0, 0, 1, 1])
    for (const { again, from, lasts, spot } of faces)
      for (const at of again) {
        expect(at).toBeGreaterThan(from)
        expect(at).toBeLessThan(from + lasts)
        const lit = shells.find(({ opensAt }) => opensAt === at)
        expect(Math.abs((lit?.shell.x ?? 9) - spot.x)).toBeLessThan(0.3)
      }
  })

  it('draws the voice over the first portrait on each side', () => {
    for (const score of [0, 55, 72, 85, 94, 100]) {
      const over = plan(score).faces.filter(({ voice }) => voice)
      expect(over, `${score}`).toHaveLength(2)
      expect(over[0].spot).not.toBe(over[1].spot)
      expect(over).toEqual(plan(score).faces.slice(0, 2))
    }
  })

  it('takes the portraits in their order, and none twice', () => {
    expect(namesOf(plan(100))).toEqual(FACES.slice(0, 4))
    const twice = plan(100, 'score', ['me', 'one', 'me', 'one', 'two'])
    expect(namesOf(twice)).toEqual(['me', 'one', 'two'])
    expect(namesOf(plan(100, 'score', []))).toEqual([])
    const anyone = namesOf(plan(100, 'score', null))
    expect(new Set(anyone).size).toBe(4)
    expect(anyone.every((name) => ANYONE.includes(name))).toBe(true)
  })

  it('has a friendly face first after a low score', () => {
    const faces = ['kurt-cobain', 'johnny-cash', 'dolly-parton', 'elvis']
    const names = (score: number): string[] =>
      namesOf(plan(score, 'score', faces))
    expect(names(30)).toEqual(['dolly-parton', 'elvis'])
    expect(names(60)).toEqual(['kurt-cobain', 'johnny-cash'])
    // Where nobody of the singer's own smiles, the closest are as good.
    expect(namesOf(plan(30))).toEqual(['one', 'two'])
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

describe('the good night', () => {
  it('ends in some twelve seconds, whatever the best score was', () => {
    const night = plan(30, 'night')
    expect(night.shells.length).toBe(plan(100, 'night').shells.length)
    expect(endOf(night)).toBeGreaterThan(11)
    expect(endOf(night)).toBeLessThan(14)
  })

  it('has its portraits in one place, and keeps the others for later', () => {
    const { faces, left } = plan(94, 'night')
    expect(new Set(faces.map(({ spot }) => spot)).size).toBe(1)
    faces.slice(1).forEach(({ from }, n) => {
      expect(from).toBeGreaterThan(faces[n].from + faces[n].lasts - 0.2)
    })
    expect(left).toEqual(FACES.slice(faces.length))
  })

  it('opens one shell right behind the orb, and never out of it', () => {
    for (const scene of ['night', 'best'] as const) {
      const [left] = spotsFor(scene, TV)
      const { x, y, width } = TV.orb
      expect([left.x, left.y]).toEqual([x, y])
      const about = plan(94, scene).shells.filter(
        ({ shell }) => shell.x === x && shell.y === y,
      )
      expect(about).toHaveLength(1)
      const [{ shell }] = about
      expect(shell.kind).toBe('flower')
      // All round the voice, too, and not a tuft on the rim of the ball.
      expect(shell.size).toBeGreaterThan(2 * TV.reach * width)
    }
  })
})

describe('the show on a phone', () => {
  it('has the closest portrait, and that one stays', () => {
    for (const score of [30, 55, 72, 94, 100]) {
      expect(namesOf(plan(score, 'card'))).toEqual(['one'])
      expect(plan(score, 'card').faces[0].stays).toBe(true)
    }
  })

  it('lights it up again with every shell after the first', () => {
    const again = (score: number): number[] =>
      plan(score, 'card').faces[0].again
    const { shells } = plan(94, 'card')
    expect(shells).toHaveLength(4)
    expect(again(94)).toEqual(shells.slice(1).map(({ opensAt }) => opensAt))
    expect([30, 55, 72].map((score) => again(score).length)).toEqual([0, 0, 1])
  })

  it('ends the night without one', () => {
    expect(plan(94, 'best').faces).toHaveLength(0)
    expect(plan(94, 'best').shells).toHaveLength(1)
  })
})
