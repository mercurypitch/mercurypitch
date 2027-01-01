// ============================================================
// Card mesh — the voice twin's card as a solid object
// ============================================================
//
// 320 triangles: two faces with rounded corners, a bevel round each and the
// gilded side between them. One unit is the card's height. Every vertex is
// seven numbers: position, normal, and which part it belongs to (1 the twin's
// face, -1 the range's, 0 the side, 2 its glow), which the shader reads as `k`.
//
// The side is wound to look inwards, so drawing the card as it is shows the
// inside of its far side: the line of gold round the resting card. What of the
// side faces the eye comes in a pass of its own (card-renderer.ts).

/** The card's width, as a part of its height. */
export const CARD_WIDTH = 0.64
export const CARD_THICKNESS = 0.036
/** The eye stands this many card heights away. */
export const EYE = 2.6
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

export interface CardMesh {
  readonly vertices: Float32Array<ArrayBuffer>
  /** The vertices by number: the two faces come first, the side begins at
   *  `side`, its glow at `glow`, and there are `count` in all. */
  readonly side: number
  readonly glow: number
  readonly count: number
}

export function cardMesh(): CardMesh {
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
  const side = v.length / VERTEX_SIZE
  const slope = 0.7071
  band(RADIUS - BEVEL, half, RADIUS, half - BEVEL, slope, slope)
  band(RADIUS, half - BEVEL, RADIUS, -half + BEVEL, 1, 0)
  band(RADIUS, -half + BEVEL, RADIUS - BEVEL, -half, slope, -slope)

  // The glow is one sheet, laid round the side toward the eye by the shader:
  // these are only its corners.
  const glow = v.length / VERTEX_SIZE
  for (const [x, y] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    v.push(x, y, 0, 0, 0, 1, 2)
  }

  return {
    vertices: new Float32Array(v),
    side,
    glow,
    count: v.length / VERTEX_SIZE,
  }
}
