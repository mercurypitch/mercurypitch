// ============================================================
// Card mesh — the voice twin's card as a solid object
// ============================================================
//
// 320 triangles: two faces with rounded corners, a bevel round each and the
// gilded edge between them. One unit is the card's height. Every vertex is
// seven numbers: position, normal, and which part it belongs to (1 the twin's
// side, -1 the range side, 0 the edge), which the shader reads as `k`.

/** The card's width, as a part of its height. */
export const CARD_WIDTH = 0.64
export const CARD_THICKNESS = 0.036
/** Numbers per vertex: x y z, nx ny nz, part. */
export const VERTEX_SIZE = 7

const HEIGHT = 1
const RADIUS = 0.047
const BEVEL = 0.008
const CORNER_STEPS = 9

// A point of the outline: the centre of its corner and the way out from it.
type Rim = readonly [x: number, y: number, outX: number, outY: number]

function outline(): Rim[] {
  const x = CARD_WIDTH / 2 - RADIUS
  const y = HEIGHT / 2 - RADIUS
  const corners = [
    [x, y, 0],
    [-x, y, 90],
    [-x, -y, 180],
    [x, -y, 270],
  ] as const
  const rim: Rim[] = []
  for (const [cx, cy, from] of corners) {
    for (let i = 0; i <= CORNER_STEPS; i++) {
      const a = ((from + (90 * i) / CORNER_STEPS) * Math.PI) / 180
      rim.push([cx, cy, Math.cos(a), Math.sin(a)])
    }
  }
  return rim
}

const at = (p: Rim, r: number): readonly [number, number] => [
  p[0] + p[2] * r,
  p[1] + p[3] * r,
]

export function cardMesh(): Float32Array<ArrayBuffer> {
  const rim = outline()
  const n = rim.length
  const half = CARD_THICKNESS / 2
  const v: number[] = []

  for (const side of [1, -1]) {
    for (let i = 0; i < n; i++) {
      const a = at(rim[i], RADIUS - BEVEL)
      const b = at(rim[(i + 1) % n], RADIUS - BEVEL)
      const [first, second] = side > 0 ? [a, b] : [b, a]
      v.push(0, 0, half * side, 0, 0, side, side)
      v.push(first[0], first[1], half * side, 0, 0, side, side)
      v.push(second[0], second[1], half * side, 0, 0, side, side)
    }
  }

  const band = (
    r1: number,
    z1: number,
    r2: number,
    z2: number,
    out: number,
    nz: number,
  ): void => {
    for (let i = 0; i < n; i++) {
      const p = rim[i]
      const q = rim[(i + 1) % n]
      const corner = (from: Rim, r: number, z: number): void => {
        const [x, y] = at(from, r)
        v.push(x, y, z, from[2] * out, from[3] * out, nz, 0)
      }
      corner(p, r1, z1)
      corner(q, r1, z1)
      corner(q, r2, z2)
      corner(p, r1, z1)
      corner(q, r2, z2)
      corner(p, r2, z2)
    }
  }
  const slope = 0.7071
  band(RADIUS - BEVEL, half, RADIUS, half - BEVEL, slope, slope)
  band(RADIUS, half - BEVEL, RADIUS, -half + BEVEL, 1, 0)
  band(RADIUS, -half + BEVEL, RADIUS - BEVEL, -half, slope, -slope)

  return new Float32Array(v)
}
