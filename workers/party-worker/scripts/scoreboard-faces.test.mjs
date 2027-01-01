// The scoreboard's portraits on their way into the build: all of them there, a
// net for every change, and no net that folds over.

import { copyFileSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ALL_ROUNDS, spotOf } from '../client/board-rounds'
import { NET, readNets } from '../client/face-morph'
import { copyBoardFaces, preparedFaces } from './scoreboard-faces.mjs'

const PREPARED = fileURLToPath(new URL('./scoreboard-faces/', import.meta.url))
let from = ''
let to = ''

beforeEach(() => {
  from = mkdtempSync(join(tmpdir(), 'board-from-'))
  to = mkdtempSync(join(tmpdir(), 'board-to-'))
  for (const file of readdirSync(PREPARED))
    copyFileSync(join(PREPARED, file), join(from, file))
})
afterEach(() => {
  for (const dir of [from, to]) rmSync(dir, { recursive: true, force: true })
})

describe('the scoreboard’s portraits', () => {
  it('reach the TV: the pictures and the nets, and nothing else', () => {
    writeFileSync(join(to, 'somebody-from-before.webp'), '')
    copyBoardFaces(to, from)
    const { names } = preparedFaces()
    expect(readdirSync(to).sort()).toEqual(
      [...names.map((name) => `${name}.webp`), 'nets.bin'].sort(),
    )
  })

  it('a missing portrait stops the build and says who', () => {
    const [gone] = preparedFaces().names
    rmSync(join(from, `${gone}.webp`))
    expect(() => copyBoardFaces(to, from)).toThrow(
      `No scoreboard portrait of ${gone}`,
    )
  })

  it('a change without its net stops the build', () => {
    const nets = readFileSync(join(from, 'nets.bin'))
    writeFileSync(join(from, 'nets.bin'), nets.subarray(0, nets.length / 2))
    expect(() => copyBoardFaces(to, from)).toThrow('nets for them')
  })
})

describe('the rounds', () => {
  const names = ALL_ROUNDS.flatMap((round) => round.names)

  it('nobody is in two of them, and everybody is a portrait of the app', () => {
    const isOurs = (name) =>
      existsSync(
        new URL(`../../../public/legends/${name}.webp`, import.meta.url),
      )
    expect(new Set(names).size).toBe(names.length)
    expect(names.filter((name) => !isOurs(name))).toEqual([])
  })

  it('every face has its place in its picture', () => {
    for (const { x, eyes, size } of names.map(spotOf)) {
      expect(Math.abs(x - 0.5)).toBeLessThan(0.2)
      expect(Math.abs(eyes - 0.5)).toBeLessThan(0.2)
      expect(size).toBeGreaterThan(0.2)
    }
  })
})

describe('the nets', () => {
  const file = readFileSync(join(PREPARED, 'nets.bin'))
  const nets = readNets(
    file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
  )
  const knots = NET.across * NET.down

  it('there is one for every step, and a round begins where the last one ended', () => {
    let before = 0
    for (const { names, firstNet } of ALL_ROUNDS) {
      expect(firstNet).toBe(before)
      before += names.length
    }
    expect(nets).toHaveLength(before)
  })

  it('every colour has changed when the change is over', () => {
    for (const { when } of nets)
      for (let knot = 0; knot < knots; knot += 1) {
        const [begins, takes] = [when[2 * knot], when[2 * knot + 1]]
        expect(begins).toBeGreaterThanOrEqual(0)
        // The graphics chip divides by it.
        expect(takes).toBeGreaterThan(0.05)
        expect(begins + takes).toBeLessThanOrEqual(1.001)
      }
  })

  it('no cell of any net turns inside out', () => {
    const at = (net, x, y) => [
      net[(y * NET.across + x) * 2] * 580,
      net[(y * NET.across + x) * 2 + 1] * 720,
    ]
    const folded = (net) => {
      let count = 0
      for (let y = 0; y + 1 < NET.down; y += 1)
        for (let x = 0; x + 1 < NET.across; x += 1) {
          const [a, b, c] = [
            at(net, x, y),
            at(net, x + 1, y),
            at(net, x, y + 1),
          ]
          const area =
            (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
          if (area <= 0) count += 1
        }
      return count
    }
    for (const { from, to } of nets) expect(folded(from) + folded(to)).toBe(0)
  })
})
