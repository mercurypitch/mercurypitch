// ============================================================
// Party cheer light — one cheer, on its way up and open
// ============================================================
//
// A star goes up, a few sparks go out behind it, and it opens into a small
// firework in the colour of the guest who cheered: streaks fly out, get slower
// and shorter, and what is left of them glitters, sinks and goes out. Where a
// spark is follows from its age alone, as in the fireworks after a song. A TV
// may draw a song at the same time, so a light is a few strokes and small
// pictures, each painted once for its colour and size.
//
// Tests: cheer-light.test.ts.

import type { Rgb } from './fireworks'
import { createDice, ease, LIGHT, softLight } from './fireworks'

/** It goes up for so long, and is open, in seconds. */
export const RISE = 0.65
export const OPEN = 0.8

/** Lengths in pixels. */
export interface CheerLight {
  color: Rgb
  /** Where it opens, and how far it reaches there. */
  x: number
  y: number
  reach: number
  /** How far below that it starts, and how far aside. */
  way: number
  drift: number
  /** The size of the star on its way up. */
  spark: number
  /** How far below its place the picture ends. */
  floor: number
  /** 1, and less for one that makes room. */
  strength: number
  /** 0 to 1, for all that is a little different each time. */
  seed: number
}

const TURN = 2 * Math.PI

const mix = (from: Rgb, to: Rgb, share: number): Rgb => [
  Math.round(from[0] + (to[0] - from[0]) * share),
  Math.round(from[1] + (to[1] - from[1]) * share),
  Math.round(from[2] + (to[2] - from[2]) * share),
]

// ── Its sparks ───────────────────────────────────────────────

/** Lengths in shares of the light's reach. */
export interface CheerSpark {
  /** Which way it flies, */
  turn: number
  /** and how far the air lets it. */
  out: number
  /** When it goes out, in seconds after the light opened. */
  until: number
}

/** How far out the last spark gets with all it falls. */
export const FURTHEST = 0.92
const FALL = 0.12
/** All sparks of a shell are one stroke. Close to the middle there are fewer:
 * as many as further out would be the petals of a flower. */
const SHELLS = [
  { count: 11, out: FURTHEST - FALL },
  { count: 8, out: 0.58 },
  { count: 5, out: 0.34 },
] as const

/** Sparks of a light, shell by shell, another handful for each seed. */
export function sparksOf(seed: number): CheerSpark[][] {
  const dice = createDice(seed)
  return SHELLS.map(({ count, out }) => {
    const first = TURN * dice()
    return Array.from({ length: count }, (_, n) => ({
      turn: first + (TURN * (n + 0.55 * (dice() - 0.5))) / count,
      out: out * (1 - 0.14 * dice()),
      until: OPEN * (0.72 + 0.28 * dice()),
    }))
  })
}

/** How hard the air holds them. */
const AIR = 7.5
/** Which share of its way a spark has come by then, */
const comeAt = (age: number): number => 1 - Math.exp(-AIR * Math.max(0, age))
/** and how far it has sunk. */
const sunkAt = (age: number): number =>
  FALL * Math.pow(Math.min(1, age / OPEN), 2)

// ── Pictures, each painted once ──────────────────────────────

const pictures: Record<string, HTMLCanvasElement | undefined> = {}
/** Sizes there are, in pixels from the middle: a grain, and the glint of a star
 * on its way up. */
const SIZES = [16, 32, 64]

/** A picture for so much reach, its middle at 0, that adds light to light. */
function picture(
  name: string,
  reach: number,
  paint: (ctx: CanvasRenderingContext2D, half: number) => void,
): HTMLCanvasElement {
  const half =
    SIZES.filter((size) => size >= reach)[0] ?? SIZES[SIZES.length - 1]
  const key = `${name} ${half}`
  const known = pictures[key]
  if (known !== undefined) return known
  const canvas = document.createElement('canvas')
  canvas.width = 2 * half
  canvas.height = 2 * half
  pictures[key] = canvas
  const ctx = canvas.getContext('2d')
  if (ctx === null) return canvas
  ctx.translate(half, half)
  ctx.globalCompositeOperation = 'lighter'
  paint(ctx, half)
  return canvas
}

const placeOf = (turn: number, out: number): [x: number, y: number] => [
  Math.cos(turn) * out,
  Math.sin(turn) * out,
]

/** What is left of a streak: a white grain in a little light of its colour. */
const grainOf = (color: Rgb, wide: number): HTMLCanvasElement =>
  picture(`grain ${color.join()}`, wide, (ctx, half) => {
    ctx.drawImage(softLight(color), -half, -half, 2 * half, 2 * half)
    ctx.drawImage(softLight(LIGHT.white), -half / 2, -half / 2, half, half)
  })

/** A star as a lens shows it: four thin points of light, so long. */
const glintOf = (color: Rgb, long: number): HTMLCanvasElement =>
  picture(`glint ${color.join()}`, long, (ctx, half) => {
    const line = color.join()
    ctx.lineWidth = 0.06 * half
    ctx.lineCap = 'round'
    for (const [x, y] of [
      [half, 0],
      [-half, 0],
      [0, half],
      [0, -half],
    ]) {
      const point = ctx.createLinearGradient(x, y, 0, 0)
      point.addColorStop(0, `rgba(${line},0)`)
      point.addColorStop(1, `rgb(${line})`)
      ctx.strokeStyle = point
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(0, 0)
      ctx.stroke()
    }
    const heart = half / 4
    ctx.drawImage(softLight(color), -heart, -heart, 2 * heart, 2 * heart)
  })

// ── A frame ──────────────────────────────────────────────────

/** Adds a picture, that far to each side of a place. It never stretches one:
 * a light with a tail is a drop. */
function stamp(
  ctx: CanvasRenderingContext2D,
  image: HTMLCanvasElement,
  [x, y, radius]: readonly [x: number, y: number, radius: number],
  strength: number,
): void {
  if (strength <= 0.01) return
  ctx.globalAlpha = Math.min(1, strength)
  ctx.drawImage(image, x - radius, y - radius, 2 * radius, 2 * radius)
}

/** Sparks behind the first one, and how long after it they come by. */
const BEHIND = 4
const LATER = 0.06

/** Fast at first. It opens as it comes to a stand. */
function wayOn({ way, drift }: CheerLight, age: number): [number, number] {
  const left = Math.pow(1 - age / RISE, 1.6)
  return [drift * left, way * left]
}

function paintRise(
  ctx: CanvasRenderingContext2D,
  light: CheerLight,
  age: number,
): void {
  const { color, spark, floor, strength, seed } = light
  const dice = createDice(seed)
  const [x, y] = wayOn(light, age)
  // Over the picture's lower edge it comes bit by bit: that would cut it.
  const isIn = (down: number): number =>
    strength * ease(0, 2.5 * spark, floor - down)
  for (let n = 1; n <= BEHIND; n += 1) {
    const aside = (dice() - 0.5) * spark * 1.6
    if (age <= n * LATER) break
    const [alongX, alongY] = wayOn(light, age - n * LATER)
    // One that catches up goes out first: it would give the light a tail.
    const apart = ease(spark, 2 * spark, alongY - y)
    const size = spark * (0.52 - 0.05 * n)
    stamp(
      ctx,
      softLight(color),
      [alongX + aside, alongY, size],
      (0.95 - 0.15 * n) * apart * isIn(alongY),
    )
  }
  const comesUp = ease(0, 0.12, age) * isIn(y)
  stamp(ctx, softLight(color), [x, y, 1.5 * spark], comesUp)
  stamp(ctx, softLight(LIGHT.white), [x, y, 0.6 * spark], comesUp)
  const shine = comesUp * (0.6 + 0.4 * dice())
  const glint = glintOf(mix(color, LIGHT.white, 0.5), 1.6 * spark)
  stamp(ctx, glint, [x, y, 1.6 * spark], shine)
}

/** A streak is as long as its spark's way in so many seconds. */
const TRAIL = 0.085
/** The streaks go out while the grains come that are left of them: it must not
 * get dark in between, nor may a bright streak have a bright head. */
const STREAKS_FADE = [0.13, 0.32] as const
const GRAINS_COME = [0.14, 0.27] as const

/** Streaks out of the middle, thin at both ends: with a head they would swim. */
function paintStreaks(
  ctx: CanvasRenderingContext2D,
  { color, reach, strength }: CheerLight,
  shells: readonly CheerSpark[][],
  age: number,
): void {
  const left = 1 - ease(STREAKS_FADE[0], STREAKS_FADE[1], age)
  if (left <= 0) return
  const line = mix(color, LIGHT.white, 0.45 * left).join()
  ctx.globalAlpha = strength * left
  ctx.lineWidth = 1.2 + 0.012 * reach
  ctx.lineCap = 'butt'
  shells.forEach((sparks, n) => {
    const far = SHELLS[n].out * reach
    const [foot, tip] = [comeAt(age - TRAIL) * far, comeAt(age) * far]
    const light = ctx.createRadialGradient(0, 0, foot * 0.86, 0, 0, tip)
    light.addColorStop(0, `rgba(${line},0)`)
    light.addColorStop(0.7, `rgb(${line})`)
    light.addColorStop(1, `rgba(${line},0)`)
    ctx.strokeStyle = light
    ctx.beginPath()
    for (const { turn, out } of sparks) {
      ctx.moveTo(...placeOf(turn, comeAt(age - TRAIL) * out * reach))
      ctx.lineTo(...placeOf(turn, comeAt(age) * out * reach))
    }
    ctx.stroke()
  })
}

/** They flicker, each in its own time, and go out one after the other. */
function paintGrains(
  ctx: CanvasRenderingContext2D,
  { color, reach, strength }: CheerLight,
  shells: readonly CheerSpark[][],
  age: number,
): void {
  const isIn = strength * ease(GRAINS_COME[0], GRAINS_COME[1], age)
  if (isIn <= 0) return
  const wide = 4 + 0.1 * reach
  const grain = grainOf(color, wide)
  for (const sparks of shells)
    sparks.forEach(({ turn, out, until }, n) => {
      const [x, y] = placeOf(turn, comeAt(age) * out * reach)
      const beat = 0.78 + 0.22 * Math.sin(38 * age + 2.4 * n)
      const isLit = 1 - ease(0.45 * until, until, age)
      stamp(ctx, grain, [x, y, wide], isIn * beat * isLit)
    })
}

function paintOpen(
  ctx: CanvasRenderingContext2D,
  light: CheerLight,
  age: number,
): void {
  const { color, reach, strength, seed } = light
  // White hot in the middle as it opens. That goes out as the streaks leave it.
  const flash = strength * (1 - ease(0.03, 0.16, age))
  const glow = strength * 0.8 * (1 - ease(0.04, 0.34, age))
  const shells = sparksOf(seed)
  ctx.save()
  ctx.translate(0, sunkAt(age) * reach)
  stamp(ctx, softLight(color), [0, 0, 0.85 * reach], glow)
  stamp(ctx, softLight(LIGHT.white), [0, 0, 0.4 * reach], flash)
  paintStreaks(ctx, light, shells, age)
  paintGrains(ctx, light, shells, age)
  ctx.restore()
}

/** Paints a light, so many seconds after it left. */
export function paintCheer(
  ctx: CanvasRenderingContext2D,
  light: CheerLight,
  age: number,
): void {
  if (age < 0 || age >= RISE + OPEN) return
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.translate(light.x, light.y)
  if (age < RISE) paintRise(ctx, light, age)
  else paintOpen(ctx, light, age - RISE)
  ctx.restore()
}

/** The moment a light stands still at: open, with its streaks and its grains. */
const STILL = 0.2

/** The same for somebody who asked for less movement: it comes and goes, open,
 * where it is. */
export function paintStill(
  ctx: CanvasRenderingContext2D,
  light: CheerLight,
  age: number,
): void {
  const isThere = ease(0, 0.35, age) * (1 - ease(0.8, RISE + OPEN, age))
  if (isThere <= 0) return
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.translate(light.x, light.y)
  paintOpen(ctx, { ...light, strength: light.strength * isThere }, STILL)
  ctx.restore()
}
