// Draws the pictures the party's queue is made of (client/tv-queue.ts): one
// solid flight of steps up to the stage, and for each of the guests' colours a
// glass, the liquid in it, the light that falls through it and the light round
// it. The page only places and moves the results: a TV has nothing to draw.
//
//   node workers/party-worker/scripts/draw-queue.mjs [out-dir]
//
// Writes to public/party/queue/, which is committed: run it again after a
// change here. Where the steps are is in client/tv-queue-places.ts too, and
// its test holds the two together.

import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import sharp from 'sharp'

const here = dirname(fileURLToPath(import.meta.url))
const { abs, exp, max, min, PI, round, sin } = Math
const clamp = (x) => min(1, max(0, x))
const smooth = (from, to, x) => {
  const t = clamp((x - from) / (to - from))
  return t * t * (3 - 2 * t)
}
const mix = (a, b, t) => a.map((v, n) => v + (b[n] - v) * t)
const css = (color, alpha = 1) =>
  `rgba(${color.map((v) => round(v)).join()},${Number(alpha.toFixed(3))})`
/** The same grain every time, so that a picture only changes with its script. */
const grain = (seed) => {
  let s = seed
  const dice = () => (s = (s * 48271) % 2147483647) / 2147483647
  return () => dice() + dice() - 1
}

// ── The steps ────────────────────────────────────────────────

/** What they are made of: in the dark, in the light, and on the edge that
 * catches it. */
const DARK = [13, 11, 27]
const LIT = [124, 106, 222]
const EDGE = [205, 196, 255]
/** So much of a step's top lies behind what stands on it. */
const BEHIND = 0.56

/** Steps of one flight, seen from the front and a little above, in one light
 * from over the stage. In the numbers of a screen 1920 wide.
 *
 * `stands`: where a glass touches each step. `from`, `to`: half the width of
 * the first and of the last. `tread`: how much of a step's top is seen, and
 * `deep` of the first one's. `foot`: where the flight ends, over the last
 * `fade` of it in the dark. `lit`: the share of the light on the first. */
export const FLIGHTS = {
  // The landing the singer stands on, and the free step below it.
  top: { stands: [215, 303], from: 86, to: 87, deep: 46, foot: 368.96 },
  song: {
    stands: [388, 493, 590.5, 679.5, 764],
    from: 88,
    to: 92,
    lit: 0.92,
    foot: 818,
  },
  // One song more than that, and everybody stands a little closer.
  six: {
    stands: [388, 484, 573, 657, 737.5, 815.5],
    from: 88,
    to: 92,
    lit: 0.92,
    foot: 842,
  },
  // Before the first song, next to the large code.
  start: {
    stands: [308, 440, 553, 654.5, 748, 835, 913.5],
    from: 118,
    to: 128,
    tread: 38,
    deep: 48,
    foot: 985,
  },
  // By itself, under whoever is called.
  stage: { stands: [483], from: 430, to: 430, deep: 52, foot: 580, fade: 76 },
}

/** Where its picture lies: its upper edge, and half its width. */
export function frameOf({ stands, from, to, tread = 34, deep = tread, foot }) {
  const top = stands[0] - deep * BEHIND
  return { top, half: max(from, to) + 2, high: round(foot - top) }
}

function drawFlight(flight) {
  const { stands, from, to, tread = 34, deep = tread, fade = 0 } = flight
  const { top, half, high } = frameOf(flight)
  const each = (to - from) / max(1, stands.length - 1)
  const steps = stands.map((y, n) => {
    const seen = n === 0 ? deep : tread
    return {
      back: y - seen * BEHIND - top,
      front: y + seen * (1 - BEHIND) - top,
      half: from + each * n,
      // It gets a little wider along every top, and its front is straight.
      less: n === 0 ? deep * 0.16 : each,
      light: (flight.lit ?? 1) * (1 - n * 0.05),
    }
  })
  const noise = grain(31)
  return pixels(half * 2, high, (x, y) => {
    let n = 0
    while (n + 1 < steps.length && y >= steps[n + 1].back) n += 1
    const step = steps[n]
    const aside = abs(x - half)
    const t = clamp((y - step.back) / (step.front - step.back))
    const wide = step.half - step.less * (1 - t)
    let color
    if (y < step.front) {
      const side = 1 - 0.5 * clamp(aside / wide) ** 2.2
      color = mix(DARK, LIT, (0.3 + 0.62 * t ** 0.9) * step.light * side)
      const edge = exp(-(((y - step.front + 1.6) / 1.5) ** 2))
      color = mix(color, EDGE, 0.5 * edge * step.light * side)
    } else {
      // Under each edge lies its shadow, and the next step throws a little
      // light back up.
      const end = n + 1 < steps.length ? steps[n + 1].back : high
      const v = clamp((y - step.front) / (end - step.front))
      const lit = 0.235 - 0.1 * exp(-(y - step.front) / 7) + 0.06 * v ** 3
      const side = 1 - 0.35 * clamp(aside / wide) ** 2
      color = mix(DARK, LIT, lit * step.light * side)
    }
    const ends = fade === 0 ? 1 : 1 - smooth(high - fade, high, y)
    const alpha = clamp(wide - aside + 0.5) * clamp(y + 0.5) * ends
    const g = noise()
    return [...color.map((v) => v + g), alpha * 255]
  })
}

/** `paint(x, y)` says what a pixel is: red, green, blue and alpha, to 255. */
function pixels(width, height, paint) {
  const data = Buffer.alloc(width * height * 4)
  for (let y = 0, k = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1, k += 4)
      paint(x + 0.5, y + 0.5).forEach((v, n) => {
        data[k + n] = max(0, min(255, round(v)))
      })
  return sharp(data, { raw: { width, height, channels: 4 } })
}

// ── Light ────────────────────────────────────────────────────

/** A light that thins out to nothing, with the grain that keeps a dark one
 * from showing steps on a large screen. */
function drawLight(width, height, color, strength, strong = 1) {
  const noise = grain(9)
  return pixels(width, height, (x, y) => {
    const r = min(1, ((2 * x) / width - 1) ** 2 + ((2 * y) / height - 1) ** 2)
    const alpha = r >= 1 ? 0 : strength(1 - r) * strong * 255 + noise()
    return [...color, alpha]
  })
}
const SOFT = (t) => t * t * (0.55 + 0.45 * t * t)
const FLOOR = (t) => 0.55 * t * t

// ── A glass ──────────────────────────────────────────────────

const WHITE = [255, 255, 255]
/** A song nobody has taken has no light of its own. */
const NOBODY = [150, 160, 182]
/** A picture's side, and half of it: a glass is as wide as its picture. */
const SIDE = 320
const R = SIDE / 2

const stop = (at, color, alpha) =>
  `<stop offset="${at}" stop-color="${css(color)}" stop-opacity="${alpha}"/>`

/** What is in front of the liquid: the wall in the guest's colour, the light
 * on it (the score's own picture), and the rim. */
function drawGlass(color, strong, shine) {
  const width = 0.05 * R
  const rim = [
    stop(0, mix(color, WHITE, 0.72), strong),
    stop(0.35, mix(color, WHITE, 0.2), 0.92 * strong),
    stop(0.68, color, 0.84 * strong),
    stop(1, mix(color, WHITE, 0.46), strong),
  ].join('')
  return sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${SIDE}" height="${SIDE}" viewBox="${-R} ${-R} ${SIDE} ${SIDE}">
<defs>
<radialGradient id="wall" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${R}">${stop(0.6, color, 0)}${stop(0.86, color, 0.12 * strong)}${stop(1, mix(color, WHITE, 0.2), 0.62 * strong)}</radialGradient>
<radialGradient id="window">${stop(0, WHITE, 0.72 * strong)}${stop(0.45, WHITE, 0.26 * strong)}${stop(1, WHITE, 0)}</radialGradient>
<linearGradient id="rim" gradientUnits="userSpaceOnUse" x1="${-0.6 * R}" y1="${-0.8 * R}" x2="${0.6 * R}" y2="${0.8 * R}">${rim}</linearGradient>
</defs>
<circle r="${0.97 * R}" fill="url(#wall)"/>
<ellipse rx="${0.5 * R}" ry="${0.19 * R}" fill="url(#window)" transform="translate(${-0.3 * R} ${-0.62 * R}) rotate(-28.6)"/>
<image x="${-R}" y="${-R}" width="${SIDE}" height="${SIDE}" opacity="${0.38 * strong}" xlink:href="data:image/png;base64,${shine}"/>
<circle r="${0.965 * R}" fill="none" stroke="url(#rim)" stroke-width="${width}"/>
</svg>`),
  )
}

/** Two glasses wide and round again, so that it can go by for ever. Its line
 * lies a tenth of a glass under the picture's upper edge. */
function drawLiquid(color) {
  const line = 0.2 * R
  const high = 0.06 * R
  let way = ''
  for (let x = -8; x <= SIDE * 2 + 8; x += 4) {
    const y = line + high * sin((x / SIDE) * 4 * PI + 0.5)
    way += `${way === '' ? 'M' : 'L'}${x} ${y.toFixed(2)}`
  }
  const body = mix(color, [24, 10, 44], 0.3)
  const deep = mix(color, [16, 7, 34], 0.68)
  const crest = mix(color, WHITE, 0.34)
  const stroke = (width, tone, alpha) =>
    `<path d="${way}" fill="none" stroke="${css(tone)}" stroke-opacity="${alpha}" stroke-width="${width * R}"/>`
  return sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${SIDE * 2}" height="${SIDE * 1.2}">
<defs><linearGradient id="depth" x1="0" y1="0" x2="0" y2="1">${stop(0, mix(body, color, 0.5), 1)}${stop(0.2, body, 1)}${stop(1, deep, 1)}</linearGradient></defs>
<path d="${way}V${SIDE * 1.2}H-8Z" fill="url(#depth)"/>
${stroke(0.2, crest, 0.14)}${stroke(0.1, crest, 0.3)}${stroke(0.034, mix(color, WHITE, 0.86), 1)}
</svg>`),
  )
}

const linear = (v) =>
  v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4
const bright = ([r, g, b]) =>
  0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)

/** What falls through a glass onto its step, and the dark where it touches.
 * Three glasses wide, half a glass high, and it touches in the middle. */
function drawPool(color) {
  const width = SIDE * 1.5
  const height = SIDE * 0.3
  const pale = mix(color, WHITE, 0.5)
  // A bright colour lights the ground no more than a dark one.
  const even = (0.36 / max(0.1, bright(color))) ** 0.45
  const noise = grain(5)
  return pixels(width, height, (x, y) => {
    const spot = (rx, ry) => {
      const r =
        ((x - width / 2) / (rx * width)) ** 2 +
        ((y - height / 2) / (ry * height)) ** 2
      return r >= 1 ? 0 : (1 - r) ** 2
    }
    const shade = spot(0.27, 0.34) * 0.9
    const wide = spot(0.5, 0.5) * 0.62 * even
    const core = spot(0.17, 0.16) * 0.95 * even
    const light = min(1, wide + core)
    const alpha = 1 - (1 - shade) * (1 - light)
    if (alpha <= 0) return [0, 0, 0, 0]
    const tone = mix(color, pale, core / max(0.001, wide + core))
    const lit = mix([5, 2, 14], tone, light / alpha)
    return [...lit, alpha * 255 + noise()]
  })
}

// ── All of them ──────────────────────────────────────────────

/** The guests' colours are the page's own (party-shared/client). */
export function guestLights() {
  const source = readFileSync(
    join(here, '../../party-shared/client/guest-light.ts'),
    'utf8',
  )
  const [, list] = source.match(/GUEST_LIGHTS[^=]*= \[([\s\S]*?)\n\]/)
  return [...list.matchAll(/\[(\d+), (\d+), (\d+)\]/g)].map((one) =>
    one.slice(1).map(Number),
  )
}

async function drawAll(out) {
  mkdirSync(out, { recursive: true })
  const shine = (
    await sharp(join(here, '../public/party/orb/glass.webp'))
      .resize(SIDE, SIDE)
      .png()
      .toBuffer()
  ).toString('base64')
  const pictures = {
    floor: drawLight(500, 92, LIT, FLOOR),
    night: drawLight(360, 192, [86, 46, 160], SOFT),
  }
  for (const [name, flight] of Object.entries(FLIGHTS))
    pictures[`steps-${name}`] = drawFlight(flight)
  const lights = guestLights().map((color, n) => [String(n), color, 1])
  for (const [name, color, strong] of [...lights, ['none', NOBODY, 0.5]]) {
    pictures[`glass-${name}`] = drawGlass(color, strong, shine)
    pictures[`liquid-${name}`] = drawLiquid(color)
    pictures[`pool-${name}`] = drawPool(color)
    pictures[`haze-${name}`] = drawLight(240, 240, color, SOFT)
  }
  await Promise.all(
    Object.entries(pictures).map(([name, picture]) =>
      picture
        .webp({ quality: 86, alphaQuality: 80, effort: 6 })
        .toFile(join(out, `${name}.webp`)),
    ),
  )
}

if (import.meta.url === pathToFileURL(process.argv[1]).href)
  await drawAll(process.argv[2] ?? join(here, '../public/party/queue'))
