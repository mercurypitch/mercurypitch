// ============================================================
// The card as a solid: what faces which way, and the sheet its light is on
// ============================================================
//
// The side's triangles look inwards, on purpose: what the resting card shows
// of its edge, the fine line of gold, is the inside of its far side. The
// renderer draws the side toward the eye with the culling turned round, so
// both break if one triangle is wound the other way.

import { describe, expect, it } from 'vitest'
import { CARD_WIDTH, cardMesh, VERTEX_SIZE } from './card-mesh'

const mesh = cardMesh()
type Point = readonly number[]

const vertex = (i: number): Point =>
  Array.from(
    mesh.vertices.subarray(i * VERTEX_SIZE, i * VERTEX_SIZE + VERTEX_SIZE),
  )

/** Whether a triangle, as it is wound, looks away from the card's middle. */
function outward(first: number): boolean {
  const [a, b, c] = [vertex(first), vertex(first + 1), vertex(first + 2)]
  const u = [0, 1, 2].map((i) => b[i] - a[i])
  const v = [0, 1, 2].map((i) => c[i] - a[i])
  const n = [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ]
  return n[0] * a[3] + n[1] * a[4] + n[2] * a[5] > 0
}

describe('the card', () => {
  it('has faces that look out and a side that looks in', () => {
    // Two faces of 40 triangles, and three bands of 80 round them.
    expect([mesh.side, mesh.glow]).toEqual([240, 960])
    for (let i = 0; i < mesh.side; i += 3) expect(outward(i)).toBe(true)
    for (let i = mesh.side; i < mesh.glow; i += 3) {
      expect(outward(i)).toBe(false)
    }
  })

  // Whatever of a closed solid looks at the eye covers all of it, so between
  // its faces and the side toward the eye nothing can show through.
  it('is closed: every edge has a triangle on either side', () => {
    const open = new Map<string, number>()
    const name = (i: number): string => vertex(i).slice(0, 3).join(' ')
    for (let i = 0; i < mesh.glow; i += 3) {
      const turn = i < mesh.side ? [0, 1, 2] : [2, 1, 0]
      const corners = turn.map((k) => name(i + k))
      corners.forEach((from, k) => {
        const to = corners[(k + 1) % 3]
        const back = `${to}, ${from}`
        const waiting = open.get(back) ?? 0
        if (waiting === 1) open.delete(back)
        else {
          const edge = `${from}, ${to}`
          open.set(edge, (open.get(edge) ?? 0) + 1)
        }
      })
    }
    expect([...open.keys()]).toEqual([])
  })

  it('keeps faces, side and glow apart', () => {
    const parts = (from: number, to: number): number[] => {
      const found = new Set<number>()
      for (let i = from; i < to; i++) found.add(vertex(i)[6])
      return [...found].sort()
    }
    expect(parts(0, mesh.side)).toEqual([-1, 1])
    expect(parts(mesh.side, mesh.glow)).toEqual([0])
    expect(parts(mesh.glow, mesh.count)).toEqual([2])
    expect(mesh.vertices).toHaveLength(mesh.count * VERTEX_SIZE)
    expect(mesh.count - mesh.glow).toBe(6)
  })

  it('is as wide and high as its print', () => {
    let [x, y] = [0, 0]
    for (let i = 0; i < mesh.glow; i++) {
      x = Math.max(x, vertex(i)[0])
      y = Math.max(y, vertex(i)[1])
    }
    expect(x).toBeCloseTo(CARD_WIDTH / 2, 6)
    expect(y).toBeCloseTo(0.5, 6)
  })
})
