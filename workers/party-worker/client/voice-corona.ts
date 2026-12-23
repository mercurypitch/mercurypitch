// ============================================================
// Party voice corona — a voiceprint, drawn round the score
// ============================================================
//
// The app's voiceprint card draws a voice as an arc of stars: time along,
// pitch up. Here the arc goes the whole way round the orb. The way round is
// the way through the song, clockwise from the top, and the further out a star
// stands the higher it was sung. Gold stars were on the note, blue ones not,
// and pink ones come from a phone, which can't tell.
//
// Lengths are in widths of the orb, seen from its middle.

import type { Rgb, Sky, StarLight } from './fireworks'
import { LIGHT, paintLight } from './fireworks'
import type { PrintPoint } from './voice-print'

/** Where the lowest and the highest note stand. The orb ends at 0.5. */
const LOWEST = 0.585
const HIGHEST = 0.83
/** The room a corona needs, its glow with it. */
export const CORONA_REACH = 0.9
/** What the circle leaves open at the top, between the end and the start. */
const OPEN = 0.03
/** A voice that hardly moves shouldn't zigzag: at least this many semitones
 * from the lowest star to the highest. */
const LEAST_RANGE = 9
/** Stars further apart than this many of their steps are two phrases. */
const SAME_PHRASE = 2.5
/** And so are pitches further apart than this, in semitones: no voice glides
 * that fast, and a detector that jumps an octave does. */
const WIDEST_STEP = 7
/** Pitches this close, in semitones, are one held note. */
const HELD = 0.7

/** How a star is drawn: the lines to it, its glow, its core, and what flies
 * off when the voice lets go. */
interface StarLook extends StarLight {
  line: string
  glow: Rgb
  core: string
  /** How strong its ray and its glow are. */
  ray: number
  shine: number
}
const HIT: StarLook = {
  color: LIGHT.cream,
  later: LIGHT.gold,
  bright: 1,
  line: '255,206,120',
  glow: LIGHT.gold,
  core: '#fff3cf',
  ray: 0.36,
  shine: 1,
}
const MISS: StarLook = {
  color: LIGHT.blue,
  later: LIGHT.violet,
  bright: 0.8,
  line: '143,163,255',
  glow: LIGHT.blue,
  core: '#c3ccff',
  ray: 0.26,
  shine: 0.7,
}
const HEARD: StarLook = {
  color: LIGHT.pink,
  later: LIGHT.violet,
  bright: 1,
  line: '255,170,222',
  glow: LIGHT.pink,
  core: '#ffe9f6',
  ray: 0.34,
  shine: 0.85,
}

export interface CoronaStar {
  /** The share of the way round at which it lights up. */
  at: number
  x: number
  y: number
  light: StarLook
  /** 1 for the middle of a long note, less for a passing one. */
  weight: number
  /** The star before it is of the same phrase. */
  joined: boolean
}

function rangeOf(points: readonly PrintPoint[]): [low: number, high: number] {
  const pitches = points.map((point) => point[1]).sort((a, b) => a - b)
  // One stray reading shouldn't squeeze the whole song into a line.
  const low = pitches[Math.floor(pitches.length * 0.03)]
  const high = pitches[Math.ceil(pitches.length * 0.97) - 1]
  const short = Math.max(0, LEAST_RANGE - (high - low)) / 2
  return [low - short, high + short]
}

/** The way from one star to the next, where nobody takes a breath. */
function stepOf(points: readonly PrintPoint[]): number {
  return points.reduce(
    (least, [at], n) =>
      n === 0 ? least : Math.min(least, at - points[n - 1][0]),
    1,
  )
}

/** How much of a held note a star stands for, 0 to 1. */
function weightOf(
  points: readonly PrintPoint[],
  n: number,
  phrase: number,
): number {
  let reach = 0
  for (const step of [-1, 1])
    for (let at = n + step; Math.abs(at - n) <= 4; at += step) {
      if (points[at] === undefined) break
      if (Math.abs(points[at][1] - points[n][1]) > HELD) break
      if (Math.abs(points[at][0] - points[n][0]) > phrase * 4) break
      reach += 1
    }
  return Math.min(1, reach / 6)
}

export function coronaStars(points: readonly PrintPoint[]): CoronaStar[] {
  if (points.length === 0) return []
  const [low, high] = rangeOf(points)
  const phrase = SAME_PHRASE * stepOf(points)
  const joins = (n: number): boolean =>
    points[n - 1] !== undefined &&
    points[n] !== undefined &&
    points[n][0] - points[n - 1][0] <= phrase &&
    Math.abs(points[n][1] - points[n - 1][1]) <= WIDEST_STEP
  const heights = points.map(([, midi]) =>
    Math.min(1, Math.max(0, (midi - low) / (high - low))),
  )
  return points.map(([at, , hit], n) => {
    // A line that eases into its notes, as a voice does.
    const beside = [
      joins(n) ? heights[n - 1] : heights[n],
      joins(n + 1) ? heights[n + 1] : heights[n],
    ]
    const up = heights[n] * 0.5 + (beside[0] + beside[1]) * 0.25
    const turn = 2 * Math.PI * (OPEN / 2 + at * (1 - OPEN)) - Math.PI / 2
    const out = LOWEST + (HIGHEST - LOWEST) * up
    return {
      at,
      x: Math.cos(turn) * out,
      y: Math.sin(turn) * out,
      light: hit === null ? HEARD : hit === 1 ? HIT : MISS,
      weight: weightOf(points, n, phrase),
      joined: joins(n),
    }
  })
}

/** Adds the stars from one to another to what is drawn already. The sky's
 * scale is an orb's width here, and its middle the orb's. */
export function paintStars(
  sky: Sky,
  stars: readonly CoronaStar[],
  from: number,
  to: number,
): void {
  const { ctx, scale } = sky
  for (let n = from; n < to; n += 1) {
    const { x, y, light, weight, joined } = stars[n]
    const color = light.line
    const away = Math.sqrt(x * x + y * y)
    // The ray it stands on, from the rim outwards.
    const ray = ctx.createLinearGradient(
      (x / away) * 0.51 * scale,
      (y / away) * 0.51 * scale,
      x * scale,
      y * scale,
    )
    ray.addColorStop(0, `rgba(${color},0)`)
    ray.addColorStop(1, `rgba(${color},${light.ray})`)
    ctx.beginPath()
    ctx.moveTo((x / away) * 0.51 * scale, (y / away) * 0.51 * scale)
    ctx.lineTo(x * scale, y * scale)
    ctx.lineWidth = Math.max(1, 0.0026 * scale)
    ctx.strokeStyle = ray
    ctx.stroke()
    if (joined) {
      ctx.beginPath()
      ctx.moveTo(stars[n - 1].x * scale, stars[n - 1].y * scale)
      ctx.lineTo(x * scale, y * scale)
      ctx.lineCap = 'round'
      ctx.lineWidth = 0.02 * scale
      ctx.strokeStyle = `rgba(${color},0.12)`
      ctx.stroke()
      ctx.lineWidth = Math.max(1, 0.0046 * scale)
      ctx.strokeStyle = `rgba(${color},0.75)`
      ctx.stroke()
    }
    paintLight(
      sky,
      { x, y, radius: 0.02 + 0.05 * weight },
      light.glow,
      light.shine,
    )
    ctx.beginPath()
    ctx.arc(
      x * scale,
      y * scale,
      Math.max(0.7, (0.0026 + 0.0042 * weight) * scale),
      0,
      2 * Math.PI,
    )
    ctx.fillStyle = light.core
    ctx.fill()
  }
}
