import { describe, expect, it } from 'vitest'
import { revealMs } from '../src/after-song'
import type { Shell } from './fireworks'
import { fallenAt, lifeOf, lineLight, openAt } from './fireworks'
import type { Scene } from './score-show'
import { ANYONE, CLEAR, COUNT_SEC, OWN_ONLY, planShow, programmeFor, roundAfter, scoreMs, smilesFirst, spotsFor, VOICE_FROM, VOICE_SHOW, } from './score-show'

const TV = { orb: { x: 0.89, y: 0.36, width: 0.37 }, wide: 16 / 9, reach: 0.9 }
const CARD = { orb: { x: 0.3, y: 0.36, width: 0.37 }, wide: 1.2, reach: 0.9 }
const FACES = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']

function plan(
  score: number,
  scene: Scene = 'score',
  faces: readonly string[] | null = FACES,
  seed = 0.4,
) {
  const spots = spotsFor(scene, scene === 'card' ? CARD : TV)
  return planShow(spots, programmeFor(scene, score), {
    faces,
    score,
    seed,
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

/** How far the lines of a shell get while there is anything of them to see. */
function reachOf(shell: Shell): Record<'top' | 'left' | 'right', number> {
  const { kind, x, y, size, sparks, groups } = shell
  const reach = { top: y, left: x, right: x }
  for (const { from, count, life } of groups)
    for (let share = 0; lineLight(kind, share) > 0.15; share += 0.02) {
      const age = share * life * lifeOf(shell)
      const out = openAt(kind, age) * size
      for (let n = from; n < from + count; n += 1) {
        const across = x + sparks[n * 4 + 2] * out
        const down = y + sparks[n * 4 + 3] * out + fallenAt(shell, age)
        reach.top = Math.min(reach.top, down)
        reach.left = Math.min(reach.left, across)
        reach.right = Math.max(reach.right, across)
      }
    }
  return reach
}

describe('the show after a song', () => {
  it('grows with the score', () => {
    const shells = [0, 45, 50, 69, 70, 80, 90, 99, 100].map(
      (score) => plan(score).shells.length,
    )
    expect(shells).toEqual([0, 0, 1, 1, 4, 4, 8, 8, 10])
    const gold = [70, 80, 90, 100].map(
      (score) =>
        plan(score).shells.filter(({ shell }) => shell.kind === 'willow')
          .length,
    )
    expect(gold).toEqual([0, 1, 2, 4])
    // And after all the notes the voice lets go again, right away and later.
    const again = [0, 90, 99, 100].map(
      (score) => (programmeFor('score', score).again ?? []).length,
    )
    expect(again).toEqual([0, 0, 0, 2])
  })

  it('looks different from song to song', () => {
    const seeds = Array.from({ length: 24 }, (_, n) => (n + 0.5) / 24)
    const shows = seeds.map((seed) => plan(94, 'score', FACES, seed))
    // Either side may begin, and the closest portrait still comes first.
    const sides = shows.map(({ faces }) => faces[0].spot.x < TV.orb.x)
    expect(new Set(sides).size).toBe(2)
    for (const show of shows) expect(namesOf(show)).toEqual(FACES.slice(0, 4))
    const first = shows.map(({ shells }) => shells[0].shell.groups[0].color)
    expect(new Set(first).size).toBe(4)
  })

  it('brings two portraits for every score, and four for a great one', () => {
    const faces = (score: number): number => plan(score).faces.length
    expect([0, 45, 55, 72, 85].map(faces)).toEqual([2, 2, 2, 2, 2])
    expect([90, 100].map(faces)).toEqual([4, 4])
  })

  it('gives an unscored end screen modest fireworks, fewer than a 70', () => {
    expect(VOICE_SHOW).toBeGreaterThanOrEqual(VOICE_FROM)
    expect(plan(VOICE_SHOW).shells.length).toBeLessThanOrEqual(1)
    expect(plan(VOICE_SHOW).shells.length).toBeLessThan(plan(70).shells.length)
    expect(plan(VOICE_SHOW).faces.length).toBe(2)
  })

  it('lights a portrait with the shell that opens over it', () => {
    for (const { shells, faces } of [plan(94), plan(100)])
      for (const face of faces) {
        const lit = shells.find(({ opensAt }) => opensAt === face.from)
        expect(lit).toBeDefined()
        if (lit === undefined) continue
        const beside = Math.abs(lit.shell.x - face.spot.x)
        expect(beside).toBeLessThan(lit.shell.kind === 'willow' ? 0.12 : 0.05)
        // In free air: scripts/melt-faces.test.mjs measures it on everybody.
        expect(lit.shell.y).toBeLessThan(face.spot.hair - CLEAR)
      }
    // Without a shell there is no flash either.
    expect(plan(94).faces.some(({ soft }) => soft)).toBe(false)
    expect(plan(40).faces.every(({ soft }) => soft)).toBe(true)
  })

  it('hangs gold beside a head, and never lets it grow out of one', () => {
    for (const scene of ['score', 'card'] as const)
      for (const seed of [0.1, 0.35, 0.6, 0.85]) {
        const { shells, faces } = plan(100, scene, FACES, seed)
        const gold = shells.filter(({ shell }) => shell.kind === 'willow')
        expect(gold.length).toBeGreaterThan(1)
        for (const { shell } of gold)
          for (const { spot } of faces) {
            const beside = Math.abs(shell.x - spot.x)
            expect(beside).toBeGreaterThan(0.09)
            expect(spot.hair - shell.y).toBeGreaterThan(1.15 * shell.size)
          }
      }
  })

  it('ends a great one on gold, and takes all the notes a little slower', () => {
    for (const scene of ['score', 'card'] as const)
      for (const score of [94, 100]) {
        const { shells } = plan(score, scene)
        const last = shells.slice(scene === 'score' ? -2 : -1)
        expect(last.every(({ shell }) => shell.kind === 'willow')).toBe(true)
      }
    // The voice lets go twice then, and the first portraits wait until the
    // second stars have flown by.
    for (const scene of ['score', 'card'] as const) {
      const [first] = programmeFor(scene, 100).again ?? []
      const gone = COUNT_SEC + first + 0.31 * 1.7
      expect(plan(100, scene).faces[0].from).toBeGreaterThan(gone)
    }
  })

  it('has every shell whole, on the TV and on the card', () => {
    for (const scene of ['score', 'night', 'card'] as const)
      for (const score of [55, 72, 85, 94, 100])
        for (const seed of [0.1, 0.35, 0.6, 0.85]) {
          const { wide, orb } = scene === 'card' ? CARD : TV
          // The one behind the orb lights up all of the sky.
          const beside = plan(score, scene, FACES, seed).shells.filter(
            ({ shell }) => shell.x !== orb.x,
          )
          for (const { shell } of beside) {
            const { top, left, right } = reachOf(shell)
            const what = `${scene} ${score} ${shell.kind}`
            expect(top, what).toBeGreaterThan(-0.005)
            expect(left, what).toBeGreaterThan(-0.005)
            expect(right, what).toBeLessThan(wide + 0.005)
          }
        }
  })

  it('lights up again whoever is still there when another opens', () => {
    const { shells, faces } = plan(94)
    expect(faces.map(({ again }) => again.length)).toEqual([1, 1, 1, 1])
    for (const { again, from, lasts, spot } of faces)
      for (const at of again) {
        expect(at).toBeGreaterThan(from)
        // And there is light left for a while after it.
        expect(at).toBeLessThan(from + lasts - 1)
        const lit = shells.find(({ opensAt }) => opensAt === at)
        expect(Math.abs((lit?.shell.x ?? 9) - spot.x)).toBeLessThan(0.3)
      }
  })

  it('never has two portraits in one place', () => {
    for (const score of [94, 100]) {
      const { faces } = plan(score)
      for (const { spot, from, lasts } of faces)
        for (const other of faces)
          if (other.spot === spot && other.from > from)
            expect(from + lasts).toBeLessThanOrEqual(other.from + 1e-9)
    }
  })

  it('never leaves you without anything new for two seconds', () => {
    for (const score of [94, 100]) {
      const { again = [] } = programmeFor('score', score)
      const opens = plan(score).shells.map(({ opensAt }) => opensAt)
      const voice = [0, ...again].map((after) => COUNT_SEC + after)
      const at = [...opens, ...voice].sort((a, b) => a - b)
      const waits = at.slice(1).map((next, n) => next - at[n])
      expect(Math.max(...waits)).toBeLessThan(2)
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

  it('has one that smiles first in every pair', () => {
    const [dolly, elvis] = ['dolly-parton', 'elvis']
    const [kurt, prince] = ['kurt-cobain', 'prince']
    const pairs = [dolly, kurt, elvis, prince]
    expect(smilesFirst([kurt, prince, dolly, elvis])).toEqual(pairs)
    // The singer's own has the first place, so the next is the second.
    const after = smilesFirst([dolly, kurt, elvis], undefined, 1)
    expect(after).toEqual([kurt, dolly, elvis])
    // Whoever smiles may come from further away than the other one.
    const smilesFar = (name: string): number => (pairs.indexOf(name) + 1) % 2
    expect(smilesFirst([kurt, prince, dolly, elvis], smilesFar)).toEqual(pairs)
    // And two that smile are a pair where the next one is further away.
    const last = [dolly, elvis, kurt]
    expect(smilesFirst(last, (name) => (name === kurt ? 1 : 0))).toEqual(last)
    expect(smilesFirst([kurt, prince])).toEqual([kurt, prince])
    expect(smilesFirst([])).toEqual([])
  })

  it('has only friendly company after a low score', () => {
    const faces = ['adele', 'kurt-cobain', 'dolly-parton', 'elvis']
    const names = (score: number): string[] =>
      namesOf(plan(score, 'score', faces))
    // The first may be the singer's own, and stays.
    expect(names(30)).toEqual(['adele', 'dolly-parton'])
    expect(names(60)).toEqual(['adele', 'kurt-cobain'])
    // Where nobody smiles, the closest are as good.
    expect(namesOf(plan(30))).toEqual(['one', 'two'])
  })

  it('leaves the last one on each side there, and nobody who is followed', () => {
    for (const score of [0, 50, 70, 80, 90, 100]) {
      const { faces } = plan(score)
      for (const { spot, from, stays } of faces) {
        const isLast = !faces.some(
          (other) => other.spot === spot && other.from > from,
        )
        expect(stays).toBe(isLast)
      }
    }
  })

  it('has only friendly company later on, too, after a low score', () => {
    const faces = ['adele', 'kurt-cobain', 'dolly-parton', 'elvis', 'cher']
    const later = (score: number, near = faces): string[] =>
      roundAfter(plan(score, 'score', near), score)
    const low = later(30)
    expect(low.slice(0, 3)).toEqual(['elvis', 'cher', 'dolly-parton'])
    expect(low).not.toContain('adele')
    expect(low).not.toContain('kurt-cobain')
    // Enough of them that nobody has to go from one side to the other.
    expect(new Set(low).size).toBe(low.length)
    expect(low.length).toBeGreaterThan(9)
    // Some come only as the singer's own.
    for (const name of OWN_ONLY) expect(low).not.toContain(name)
    const own = 'michael-jackson'
    expect(later(30, [own, ...faces])).toContain(own)
    expect(later(60)).toEqual([...faces.slice(2), ...faces.slice(0, 2)])
  })

  it('starts when the number has landed, and is over before the card goes', () => {
    for (const score of [0, 45, 50, 72, 84, 90, 94, 100]) {
      const show = plan(score)
      for (const { opensAt } of show.shells)
        expect(opensAt).toBeGreaterThan(COUNT_SEC)
      expect(endOf(show), `${score}`).toBeLessThanOrEqual(scoreMs(score) / 1000)
      expect(endOf(show) * 1000, `revealMs(${score})`).toBeLessThanOrEqual(
        revealMs(score),
      )
    }
    const voiceEnd = endOf(plan(VOICE_SHOW)) * 1000
    expect(voiceEnd).toBeLessThanOrEqual(revealMs(null, 'original'))
    expect(voiceEnd).toBeLessThanOrEqual(revealMs(null, 'few'))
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
      const { x, y, width } = TV.orb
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
