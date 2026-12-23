// What the pictures of the people and the plan of the fireworks owe each other:
// no shell opens in anybody's hair, hat or hands. Measured on the pictures
// themselves, for everybody and every place they get.

import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import { CLEAR, planShow, programmeFor, spotsFor } from '../client/score-show'
import { faceBox, NEAREST } from '../client/sky-faces'
import { outlineOf } from './melt-faces.mjs'

const LEGENDS = fileURLToPath(
  new URL('../../../public/legends/', import.meta.url),
)
const NAMES = readdirSync(LEGENDS)
  .filter((file) => file.endsWith('.webp'))
  .map((file) => file.slice(0, -'.webp'.length))

/** The pages as they are: a TV, its last screen, and the card on a phone. */
const TV = { orb: { x: 0.89, y: 0.36, width: 0.37 }, wide: 16 / 9, reach: 0.9 }
const NIGHT = { ...TV, orb: { x: 0.43, y: 0.5, width: 0.26 } }
const CARD = { orb: { x: 0.3, y: 0.36, width: 0.37 }, wide: 1.2, reach: 0.9 }
const SCENES = [
  ['score', TV, [0, 50, 70, 80, 90, 100]],
  ['night', NIGHT, [90]],
  ['card', CARD, [0, 50, 70, 90, 100]],
]
const SEEDS = [0.03, 0.21, 0.38, 0.55, 0.72, 0.97]

/** Darker than this, and nobody can tell that it belongs to a person. */
const SEEN = 60

/** The edge of each person, as shares of their picture. */
const edges = {}

function edgeOf({ matte, width, height }) {
  const isPerson = (x, y) => matte[y * width + x] > SEEN
  const edge = []
  for (let y = 1; y < height - 1; y += 2)
    for (let x = 1; x < width - 1; x += 1)
      if (
        isPerson(x, y) &&
        !(
          isPerson(x - 1, y) &&
          isPerson(x + 1, y) &&
          isPerson(x, y - 1) &&
          isPerson(x, y + 1)
        )
      )
        edge.push([x / width - 0.5, y / height - 0.5])
  return edge
}

beforeAll(async () => {
  for (const name of NAMES) {
    const outline = await outlineOf(name, `${LEGENDS}${name}.webp`)
    edges[name] = { ...outline, edge: edgeOf(outline) }
  }
}, 60_000)

/** How close the middle of a shell is to somebody. */
function gapTo({ shell }, { name, spot }) {
  const { x, y, width, height } = faceBox(spot, NEAREST)
  return Math.min(
    ...edges[name].edge.map(([across, down]) =>
      Math.hypot(x + across * width - shell.x, y + down * height - shell.y),
    ),
  )
}

const isThere = ({ from, lasts, stays }, { opensAt }) =>
  opensAt >= from && (stays || opensAt < from + lasts)

/** Every show there can be with somebody in it, in every place in turn. */
function* showsWith(name) {
  for (const [scene, ground, scores] of SCENES)
    for (const score of scores)
      for (const seed of SEEDS)
        for (let turn = 0; turn < 4; turn += 1) {
          const faces = NAMES.filter((other) => other !== name).slice(0, 4)
          faces.splice(turn, 0, name)
          const spots = spotsFor(scene, ground)
          const plan = planShow(spots, programmeFor(scene, score), {
            faces,
            score,
            seed,
          })
          yield { scene, score, ...plan }
        }
}

describe('the portraits in the sky', () => {
  it('are all known: where the hair begins, the chin and the lips', () => {
    expect(NAMES.length).toBeGreaterThan(30)
    // A new one is measured by eye, and gets a line in HEADS in melt-faces.mjs
    // and one in faces/lips.json.
    expect(NAMES.filter((name) => !edges[name].isKnown)).toEqual([])
  })

  it('have the top of the head on the same line, and nothing cut off', () => {
    for (const name of NAMES) {
      const { edge } = edges[name]
      expect(edge.length, name).toBeGreaterThan(200)
      const nearMiddle = edge.filter(([across]) => Math.abs(across) < 0.2)
      const top = Math.min(...nearMiddle.map(([, down]) => down + 0.5))
      expect(top, name).toBeGreaterThan(0.21)
      expect(top, name).toBeLessThan(0.27)
    }
  })

  it('have their lips in their face, and nothing burns there', () => {
    for (const name of NAMES) {
      const { matte, clear, far, width, height } = edges[name]
      const near = (reach, picture) => {
        const there = []
        for (let y = 0; y < height; y += 4)
          for (let x = 0; x < width; x += 4)
            if (far(x, y) < reach) there.push(picture[y * width + x])
        return there
      }
      const solid = near(0.03, matte).filter((there) => there > SEEN)
      expect(solid.length / near(0.03, matte).length, name).toBeGreaterThan(0.5)
      expect(Math.min(...near(0.08, clear)), name).toBeGreaterThan(250)
    }
  })

  it.each(NAMES)('keep clear of every shell: %s', (name) => {
    let shells = 0
    for (const { scene, score, shells: opened, faces } of showsWith(name))
      for (const face of faces.filter((one) => one.name === name))
        for (const shell of opened.filter((one) => isThere(face, one))) {
          shells += 1
          expect(
            gapTo(shell, face),
            `${scene} ${score}`,
          ).toBeGreaterThanOrEqual(CLEAR)
        }
    expect(shells).toBeGreaterThan(50)
  })
})
