// Draws the pictures the score orb is made of (client/score-orb.ts): the light
// on a hollow glass ball, a polished ring in chrome and in gold, the light that
// runs round it once, and the water inside. Each is worked out from a small lit
// room, so highlights sit where a real ball and a real ring would show them.
// The pages only move the results.
//
//   node workers/party-worker/scripts/draw-orb.mjs [out-dir]
//
// Writes to public/party/orb/, which is committed: run it again after a change
// here.

import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const here = dirname(fileURLToPath(import.meta.url))
const OUT = process.argv[2] ?? join(here, '../public/party/orb')
/** The side of a picture, and the samples a side of each of its pixels. */
const SIZE = Number(process.env.ORB_SIZE ?? 720)
const FINE = 3

const { abs, atan2, cos, exp, floor, hypot, max, min, PI, sin, sqrt } = Math
const clamp = (x) => min(1, max(0, x))
const smooth = (from, to, x) => {
  const t = clamp((x - from) / (to - from))
  return t * t * (3 - 2 * t)
}
const mix = (a, b, t) => a.map((v, n) => v + (b[n] - v) * t)

// ── The room ─────────────────────────────────────────────────

/** A lamp: which way it hangs, how far it reaches to the side and up (in
 * radians), how much of that is its soft edge, and its light. */
const LAMPS = [
  // The window: up on the left and behind the ball, so it lies along the rim.
  {
    at: [-0.72, 0.62, -0.36],
    reach: [0.72, 0.17],
    edge: 0.72,
    light: [2.9, 3.4, 4.4],
  },
  // A long strip on the right.
  {
    at: [0.95, 0.2, -0.2],
    reach: [0.7, 0.035],
    edge: 0.75,
    light: [0.8, 1.3, 2.7],
  },
  // The stage, pink from below.
  {
    at: [0.3, -0.85, -0.66],
    reach: [0.85, 0.1],
    edge: 0.8,
    light: [2.4, 0.85, 2.1],
  },
].map((lamp) => {
  const length = hypot(...lamp.at)
  const at = lamp.at.map((v) => v / length)
  // A frame for the lamp: its long side runs along the ball's rim.
  const round = hypot(at[0], at[1])
  const x = [-at[1] / round, at[0] / round, 0]
  const y = [
    at[1] * x[2] - at[2] * x[1],
    at[2] * x[0] - at[0] * x[2],
    at[0] * x[1] - at[1] * x[0],
  ]
  return { ...lamp, at, x, y }
})

/** The light that comes from a direction: x to the right, y up, z to you. */
function lightFrom(d) {
  // A dark room, violet along the horizon and bluer above.
  const level = exp(-((d[1] * 2.4) ** 2))
  const sky = clamp(d[1])
  // Behind you it is dark: nothing of the room shows in the ball's middle.
  const room = 1 - smooth(0.1, 0.8, d[2])
  let r = 0.03 + (0.2 * level + 0.05 * sky) * room
  let g = 0.03 + (0.16 * level + 0.1 * sky) * room
  let b = 0.06 + (0.42 * level + 0.26 * sky) * room
  for (const lamp of LAMPS) {
    const ahead = d[0] * lamp.at[0] + d[1] * lamp.at[1] + d[2] * lamp.at[2]
    if (ahead <= 0) continue
    const a = atan2(
      d[0] * lamp.x[0] + d[1] * lamp.x[1] + d[2] * lamp.x[2],
      ahead,
    )
    const u = atan2(
      d[0] * lamp.y[0] + d[1] * lamp.y[1] + d[2] * lamp.y[2],
      ahead,
    )
    const out = hypot(a / lamp.reach[0], u / lamp.reach[1])
    const on = 1 - smooth(1 - lamp.edge, 1 + lamp.edge, out)
    if (on === 0) continue
    r += lamp.light[0] * on
    g += lamp.light[1] * on
    b += lamp.light[2] * on
  }
  return [r, g, b]
}

// ── What is in it ────────────────────────────────────────────

/** How much a surface mirrors, seen at this slant (Schlick). */
const mirrors = (straight, slant) =>
  straight + (1 - straight) * (1 - slant) ** 5

/** The light on a hollow glass ball: what its near side mirrors, and, upside
 * down and weaker, what the far side does. */
function glass(x, y) {
  const r2 = x * x + y * y
  const R = RING.inner + 0.012
  if (r2 >= R * R) return [0, 0, 0, 0]
  const nx = x / R
  const ny = y / R
  const nz = sqrt(1 - nx * nx - ny * ny)
  const near = lightFrom([2 * nx * nz, 2 * ny * nz, 2 * nz * nz - 1])
  const far = lightFrom([-2 * nx * nz, -2 * ny * nz, 2 * nz * nz - 1])
  const f = mirrors(0.045, nz)
  const through = (1 - f) ** 2
  const light = near.map((v, n) => v * f + far[n] * f * through * 0.55)
  return [...light, 0]
}

/** The ring: where it runs, in halves of the picture. */
const RING = { inner: 0.93, outer: 0.988 }

/** A polished ring, in a metal that mirrors `tint` of each colour. */
const ring = (tint) => (x, y) => {
  const r = hypot(x, y)
  const middle = (RING.inner + RING.outer) / 2
  const half = (RING.outer - RING.inner) / 2
  const w = (r - middle) / half
  if (abs(w) >= 1) return [0, 0, 0, 0]
  const cx = x / r
  const cy = y / r
  // Two bevels with a flat between them, as on a watch.
  const slope = Math.sign(w) * smooth(0.1, 0.95, abs(w)) * 0.93
  const nz = sqrt(1 - slope * slope)
  const nx = cx * slope
  const ny = cy * slope
  const d = [2 * nx * nz, 2 * ny * nz, 2 * nz * nz - 1]
  const light = lightFrom(d)
  // The flat mirrors the room behind you, light and dark by turns on the way
  // round.
  const turn = atan2(cy, cx)
  const glint = (at, width) => {
    const off = atan2(sin(turn - at), cos(turn - at))
    return exp(-((off / width) ** 2))
  }
  const sweep =
    0.1 +
    1.5 * glint(2.25, 0.5) +
    1.05 * glint(-0.8, 0.42) +
    0.45 * glint(0.75, 0.2) +
    0.4 * glint(-2.5, 0.24)
  const flat = 1 - smooth(0.05, 0.6, abs(w))
  return [
    ...light.map((v, n) => {
      const f = tint[n] + (1 - tint[n]) * (1 - nz) ** 5
      return (v * 1.1 + sweep * flat * 1.5 + 0.05) * f
    }),
    1,
  ]
}

/** A light on the ring's flat, at the top and as long to the left as to the
 * right: a lamp going round, seen in polished metal. */
function glint(x, y) {
  const off = abs(atan2(x, y)) / 0.62
  if (off >= 1) return [0, 0, 0, 0]
  const along = cos((off * PI) / 2) ** 2
  const w = hypot(x, y) - (RING.inner + RING.outer) / 2
  const line = exp(-((w / 0.0085) ** 2)) * along * along
  const bloom = exp(-((w / 0.022) ** 2)) * along ** 4
  return [
    2.6 * line + 0.3 * bloom,
    2.5 * line + 0.27 * bloom,
    2.3 * line + 0.22 * bloom,
    0,
  ]
}

// ── Threads ──────────────────────────────────────────────────

const hash = (x, y) => {
  const s = sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - floor(s)
}
/** One long wave across the picture, and a shorter one on it. They end as
 * they begin, so the picture can go round, and lean as they go down. */
const wave = (u, v, at) =>
  0.8 * sin(2 * PI * u + 2.1 * v + at) +
  0.3 * sin(4 * PI * u - 3.4 * v + 2.3 * at) +
  0.1 * sin(6 * PI * u + 6 * v + 4.1 * at)

const THREADS = 10
/** Threads of light flowing through deep water. `colors`: the water at the top
 * and at the bottom, and three lights. `power`: how strong those are. */
const threads = (colors, power) => (x, y) => {
  const [top, bottom, ...lights] = colors
  const u = (x + 1) / 2
  const v = (1 - y) / 2
  // Close together here, far apart there, as folds in silk.
  const height =
    v * THREADS + 1.5 * wave(u, v, 0.9) + 0.6 * sin(5.2 * v + 2 * PI * u + 1)
  const which = floor(height)
  const away = abs(height - which - 0.5)
  // Few of them bright, and none all the way.
  const loud = 0.14 + 0.86 * hash(which, 7) ** 2.4
  const along = 0.5 + 0.5 * sin(2 * PI * u + 6 * hash(which, 2) + 1.4 * v)
  const bright = loud * (0.12 + 0.88 * along * along)
  const light = exp(-((away / 0.04) ** 2)) * bright
  const glow = exp(-((away / 0.24) ** 2)) * bright
  const hue = 0.5 + 0.5 * sin(2 * PI * u + 3.1 * v + 0.4)
  const color =
    hue < 0.5
      ? mix(lights[0], lights[1], hue * 2)
      : mix(lights[1], lights[2], hue * 2 - 1)
  const water = mix(top, bottom, smooth(-1, 0.7, -y))
  return [
    ...water.map((c, n) => c + color[n] * power * (0.75 * light + 0.22 * glow)),
    1,
  ]
}

// ── Out ──────────────────────────────────────────────────────

const toScreen = (v) =>
  v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055
const hex = (color) =>
  [1, 3, 5].map((at) => (parseInt(color.slice(at, at + 2), 16) / 255) ** 2.2)
/** Bright light rolls off instead of clipping. */
const film = (v) => 1 - exp(-v * 1.25)

/** Draws one picture. A light on glass has no body: its strength becomes how
 * much of it covers what is under it. */
async function draw(name, paint, { solid, quality = 88 }) {
  const pixels = Buffer.alloc(SIZE * SIZE * 4)
  for (let py = 0; py < SIZE; py += 1)
    for (let px = 0; px < SIZE; px += 1) {
      const sum = [0, 0, 0, 0]
      for (let sy = 0; sy < FINE; sy += 1)
        for (let sx = 0; sx < FINE; sx += 1) {
          const x = ((px + (sx + 0.5) / FINE) / SIZE) * 2 - 1
          const y = 1 - ((py + (sy + 0.5) / FINE) / SIZE) * 2
          const [r, g, b, a] = paint(x, y)
          // Rolled off sample by sample, or an edge against a lamp stays rough.
          sum[0] += film(r) * (solid ? a : 1)
          sum[1] += film(g) * (solid ? a : 1)
          sum[2] += film(b) * (solid ? a : 1)
          sum[3] += a
        }
      const count = FINE * FINE
      const light = sum.slice(0, 3).map((v) => v / count)
      const at = (py * SIZE + px) * 4
      // A little grain, or the darkest gradients show their steps.
      const grain = (hash(px, py) - 0.5) / 255
      const cover = solid ? sum[3] / count : toScreen(max(...light))
      if (cover <= 0.002) continue
      for (let n = 0; n < 3; n += 1) {
        const v = solid
          ? toScreen(light[n] / (sum[3] / count))
          : toScreen(light[n]) / cover
        pixels[at + n] = Math.round(255 * clamp(v + grain))
      }
      pixels[at + 3] = Math.round(255 * clamp(cover))
    }
  mkdirSync(OUT, { recursive: true })
  const info = await sharp(pixels, {
    raw: { width: SIZE, height: SIZE, channels: 4 },
  })
    .webp({ quality, alphaQuality: 90, effort: 6 })
    .toFile(join(OUT, `${name}.webp`))
  console.log(name, `${Math.round(info.size / 1024)} KB`)
}

await draw('glass', glass, { solid: false })
await draw('ring', ring([0.6, 0.68, 0.8]), { solid: true })
await draw('ring-gold', ring([1, 0.6, 0.17]), { solid: true })
const BLUES = ['#0f2a5e', '#070f28', '#58a6ff', '#2dd4bf', '#bc8cff']
const GOLDS = ['#c47a16', '#6e330a', '#ffb03a', '#ffdf96', '#ff9a4a']
await draw('glint', glint, { solid: false })
await draw('water', threads(BLUES.map(hex), 1.25), { solid: true, quality: 82 })
await draw('water-gold', threads(GOLDS.map(hex), 2.4), {
  solid: true,
  quality: 82,
})
