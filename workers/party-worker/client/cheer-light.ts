// ============================================================
// Party cheer light — one cheer, on its way up and open
// ============================================================
//
// A star goes up, a few sparks go out behind it, and it bursts into streaks.
// Where they end, stars come out in a ring: a voice, as one goes round a score
// (voice-corona.ts), in the colour of the guest who cheered. A TV may draw a
// song at the same time, so a ring is painted once for each colour and size,
// and a frame only moves, turns and fades it.
//
// Tests: cheer-light.test.ts.

import type { Rgb } from './fireworks'
import { createDice, ease, LIGHT, softLight } from './fireworks'

/** It goes up for so long, and is open, in seconds. */
export const RISE = 0.65
export const OPEN = 1.4

/** Lengths in pixels. */
export interface CheerLight {
  color: Rgb
  /** Which of the voices its ring is (SONGS). */
  voice: number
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

/** Light adds up, to white in the end. This is what adds up to a colour. */
const deep = (color: Rgb): Rgb => {
  const [r, g, b] = color.map((part) =>
    Math.round(255 * Math.pow(part / 255, 1.7)),
  )
  return [r, g, b]
}

// ── A voice nobody sang ──────────────────────────────────────

/** Where its lowest and its highest note stand, in shares of the light's reach:
 * the same as those of a voice round a score. */
export const LOWEST = 0.65
export const HIGHEST = 0.92
/** And the five steps of the scale. */
const STEPS = [0, 1, 2, 3, 4].map(
  (step) => LOWEST + ((HIGHEST - LOWEST) * step) / 4,
)

/** What there is to sing: phrases of notes, each a step of the scale from 0 to
 * 4 and its beats. No two notes beside each other are the same. */
const TUNES: readonly (readonly (readonly [step: number, beats: number])[])[] =
  [
    [
      [1, 1],
      [3, 1],
      [4, 3],
      [2, 1],
    ],
    [
      [3, 2],
      [2, 1],
      [0, 3],
    ],
    [
      [0, 1],
      [2, 1],
      [1, 1],
      [3, 2],
    ],
    [
      [4, 2],
      [2, 1],
      [3, 1],
    ],
    [
      [2, 1],
      [4, 1],
      [3, 1],
      [1, 3],
    ],
    [
      [1, 3],
      [0, 1],
      [2, 2],
    ],
  ]
/** What each voice sings of that. Phrases that all rise and fall alike would
 * make a clover of the ring: in these no wave has most of its shape. */
export const SONGS: readonly (readonly number[])[] = [
  [4, 3, 5, 2],
  [0, 1, 4, 2],
  [4, 5, 1, 3],
  [0, 4, 2, 5],
  [3, 0, 4, 2],
  [5, 4, 0, 3],
]
/** The breath after each phrase, in beats. */
const BREATH = 0.9
/** The way from one note to the next takes this much of either, in turns. */
const GLIDE = 0.005

export interface Note {
  /** The directions it begins and ends in. */
  from: number
  to: number
  /** How far out it stands, in shares of the light's reach. */
  out: number
  /** 1 for one that is held, and less for one that passes. */
  weight: number
}
/** Phrase by phrase, once round. */
export type Voice = readonly (readonly Note[])[]

const allOf = <T>(lists: readonly (readonly T[])[]): readonly T[] =>
  lists.reduce<readonly T[]>((all, list) => all.concat(list), [])

const voices: Voice[] = []

export function voiceOf(which: number): Voice {
  const n = which % SONGS.length
  voices[n] ??= sing(SONGS[n].map((tune) => TUNES[tune]))
  return voices[n]
}

function sing(song: typeof TUNES): Voice {
  const beats = song.reduce(
    (sum, phrase) => phrase.reduce((all, [, long]) => all + long, sum) + BREATH,
    0,
  )
  let at = 0
  return song.map((phrase) => {
    const notes = phrase.map(([step, long]) => {
      const from = at
      at += long / beats
      return {
        from: TURN * (from + GLIDE),
        to: TURN * (at - GLIDE),
        out: STEPS[step],
        weight: Math.min(1, 0.3 + 0.35 * long),
      }
    })
    at += BREATH / beats
    return notes
  })
}

// ── Its stars ────────────────────────────────────────────────

/** Lengths in shares of the light's reach. */
export interface RingStar {
  turn: number
  out: number
  size: number
  /** In the middle of a note that is held. */
  isBright: boolean
}

/** So far apart they stand. */
const APART = 0.115

const rings: (readonly RingStar[])[] = []

export function starsOf(which: number): readonly RingStar[] {
  const n = which % SONGS.length
  rings[n] ??= allOf(allOf(voiceOf(n)).map(starsIn))
  return rings[n]
}

function starsIn({ from, to, out, weight }: Note): RingStar[] {
  const isHeld = weight === 1
  const room = ((to - from) * out) / APART
  // One that is held has a star in its middle.
  const count = isHeld
    ? 1 + 2 * Math.round((room - 1) / 2)
    : Math.max(1, Math.round(room))
  return Array.from({ length: count }, (_, n) => {
    const share = (n + 0.5) / count
    const height = weight * Math.sin(Math.PI * share)
    return {
      turn: from + (to - from) * share,
      out,
      size: 0.015 + 0.026 * height * height,
      isBright: isHeld && 2 * n + 1 === count,
    }
  })
}

/** A note and the way to the next one. */
interface Stroke {
  points: readonly (readonly [turn: number, out: number])[]
  /** It goes on over a breath, but weaker. */
  isBreath: boolean
}

/** So much of a turn before and after a corner the line goes round it: with
 * corners it's a coast on a map. */
const BEND = 0.012

/** The line that the stars stand on. */
export function lineOf(which: number): Stroke[] {
  const notes = allOf(voiceOf(which))
  const bendOf = ({ from, to }: Note): number =>
    Math.min(TURN * BEND, 0.35 * (to - from))
  const steps = Array.from({ length: 13 }, (_, n) => n / 12)
  return notes.map((note, n) => {
    const next = notes[(n + 1) % notes.length]
    const begins = note.from + bendOf(note)
    const leaves = note.to - bendOf(note)
    const arrives =
      next.from + bendOf(next) + (n + 1 === notes.length ? TURN : 0)
    const along = steps.map(
      (share) => [begins + (leaves - begins) * share, note.out] as const,
    )
    const across = steps.map((share) => {
      const out = note.out + (next.out - note.out) * ease(0, 1, share)
      return [leaves + (arrives - leaves) * share, out] as const
    })
    return {
      points: along.concat(across),
      isBreath: next.from + (n + 1 === notes.length ? TURN : 0) - note.to > 0.1,
    }
  })
}

// ── Pictures, each painted once ──────────────────────────────

const pictures: Record<string, HTMLCanvasElement | undefined> = {}
/** Sizes there are, in pixels from the middle: a glint of a ring's star, and
 * rings during a song or a night's end, and with a count, on a screen of 1080
 * lines. */
const SIZES = [32, 96, 208]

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

const ringOf = ({ color, voice, reach }: CheerLight): HTMLCanvasElement =>
  picture(`ring ${voice} ${color.join()}`, reach, (ctx, half) => {
    const stars = starsOf(voice)
    const glow = softLight(deep(color))
    for (const { turn, out, size } of stars) {
      const [x, y] = placeOf(turn, out * half)
      const wide = Math.min(4.5 * size, 1.02 - out) * half
      ctx.drawImage(glow, x - wide, y - wide, 2 * wide, 2 * wide)
    }
    ctx.globalCompositeOperation = 'source-over'
    paintLine(ctx, voice, color, half)
    for (const [ink, share] of [
      [color, 1],
      [mix(color, LIGHT.white, 0.75), 0.42],
    ] as const) {
      ctx.fillStyle = `rgb(${ink.join()})`
      for (const { turn, out, size } of stars) {
        ctx.beginPath()
        ctx.arc(...placeOf(turn, out * half), share * size * half, 0, TURN)
        ctx.fill()
      }
    }
  })

/** What the stars stand on, weaker than they are. */
function paintLine(
  ctx: CanvasRenderingContext2D,
  voice: number,
  color: Rgb,
  half: number,
): void {
  ctx.lineJoin = 'round'
  ctx.lineWidth = 1.4 + 0.006 * half
  for (const { points, isBreath } of lineOf(voice)) {
    ctx.beginPath()
    for (const [turn, out] of points) ctx.lineTo(...placeOf(turn, out * half))
    ctx.strokeStyle = `rgba(${color.join()},${isBreath ? 0.2 : 0.45})`
    ctx.stroke()
  }
}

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

/** The streaks fly for so long, but have gone out a good while before. */
const BURST = 0.36
const isBurst = (age: number): number => 1 - ease(0.05, 0.11, age)
/** The way they still have to go, from 1 to 0, */
const leftOf = (age: number): number =>
  Math.pow(1 - Math.min(1, age / BURST), 3)
/** and how far they have got, in shares of it. */
const grownAt = (age: number): number => 1 - 0.83 * leftOf(age)

/** Streaks out of the middle, each on its way to a star of the ring, thin at
 * both ends. Only every other star has one: close together they're the petals
 * of a flower. They go out before the stars are there, which would be heads on
 * tails. */
function paintBurst(
  ctx: CanvasRenderingContext2D,
  { color, voice, reach, strength }: CheerLight,
  age: number,
): void {
  const line = mix(color, LIGHT.white, 0.35).join()
  const stars = starsOf(voice).filter((_, n) => n % 2 === 1)
  ctx.globalAlpha = strength * isBurst(age)
  ctx.lineWidth = 1.2 + 0.006 * reach
  for (const step of STEPS) {
    const tip = step * reach * grownAt(age)
    const long = step * reach * (0.02 + 0.6 * leftOf(age))
    const foot = Math.max(0, tip - long)
    const light = ctx.createRadialGradient(0, 0, foot, 0, 0, tip)
    light.addColorStop(0, `rgba(${line},0)`)
    light.addColorStop(0.4, `rgb(${line})`)
    light.addColorStop(1, `rgba(${line},0)`)
    ctx.strokeStyle = light
    ctx.beginPath()
    for (const { turn, out } of stars) {
      if (out !== step) continue
      ctx.moveTo(...placeOf(turn, foot))
      ctx.lineTo(...placeOf(turn, tip))
    }
    ctx.stroke()
  }
}

function paintOpen(
  ctx: CanvasRenderingContext2D,
  light: CheerLight,
  age: number,
): void {
  const { color, voice, reach, strength, seed } = light
  // White hot in the middle as long as there are streaks: a dark one makes an
  // iris of them. All of that is out when the first star of the ring shows: a
  // glow inside a ring, and streaks with stars at their ends, are an egg cell.
  const flash = 1 - ease(0.045, 0.105, age)
  const glow = strength * (1 - ease(0, 0.1, age))
  stamp(ctx, softLight(color), [0, 0, (0.5 + 2 * age) * reach], glow)
  stamp(
    ctx,
    softLight(LIGHT.white),
    [0, 0, (0.2 + 0.14 * flash) * reach],
    strength * flash,
  )
  const dice = createDice(seed)
  const spin = TURN * dice() + 0.14 * age
  const isTurned = dice() < 0.5
  const wide = reach * grownAt(age)
  const isThere = strength * ease(0.1, 0.17, age) * (1 - ease(1.05, OPEN, age))
  ctx.save()
  ctx.rotate(spin)
  if (isTurned) ctx.scale(-1, 1)
  if (isBurst(age) > 0) paintBurst(ctx, light, age)
  stamp(ctx, ringOf(light), [0, 0, wide], isThere)
  ctx.restore()
  // Its brightest stars twinkle, each in its own time.
  const long = 0.16 * reach
  const glint = glintOf(mix(color, LIGHT.white, 0.6), long)
  starsOf(voice)
    .filter(({ isBright }) => isBright)
    .forEach(({ turn, out }, n, all) => {
      const way = spin + (isTurned ? Math.PI - turn : turn)
      const beat = Math.sin(Math.PI * (2.2 * age + n / all.length))
      const [x, y] = placeOf(way, out * wide)
      stamp(ctx, glint, [x, y, long], isThere * (0.4 + 0.6 * beat * beat))
    })
}

/** Paints a light, so many seconds after it left. */
export function paintCheer(
  ctx: CanvasRenderingContext2D,
  light: CheerLight,
  age: number,
): void {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.translate(light.x, light.y)
  if (age < RISE) paintRise(ctx, light, age)
  else paintOpen(ctx, light, age - RISE)
  ctx.restore()
}

/** The same for somebody who asked for less movement: its ring comes and goes
 * where it is. */
export function paintStill(
  ctx: CanvasRenderingContext2D,
  light: CheerLight,
  age: number,
): void {
  const { x, y, reach, strength } = light
  const isThere = ease(0, 0.5, age) * (1 - ease(1.2, RISE + OPEN, age))
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  stamp(ctx, ringOf(light), [x, y, reach], strength * isThere)
  ctx.restore()
}
