// ============================================================
// Party voice corona — a voiceprint, drawn round the score
// ============================================================
//
// The app's voiceprint card draws a voice as an arc of stars: time along,
// pitch up. Here it goes the whole way round the orb: the way round is the way
// through the song, clockwise from the top, and the further out a star stands
// the higher it was sung. The same voice goes over a portrait as the arc it is
// on the card. Gold stars were on the note, blue ones not. A phone can't tell,
// so there they are all of the orb's own colour.
//
// Lengths are in widths of the orb, seen from its middle, or in heights of the
// portrait.

import type { Rgb, Sky, StarLight } from './fireworks'
import { ease, LIGHT, paintLight } from './fireworks'
import { COUNT_SEC } from './score-show'
import type { PrintPoint } from './voice-print'

/** The way a voice goes round something. */
interface Course {
  /** The angles it begins and ends at, clockwise from the right, in half
   * turns. */
  from: number
  to: number
  /** Where the lowest and the highest note stand. */
  lowest: number
  highest: number
}
/** Round the orb, which ends at 0.5, with a gap at the top between the end and
 * the start. */
const RING: Course = { from: -0.47, to: 1.47, lowest: 0.585, highest: 0.83 }
/** Over a head, from beside one shoulder to beside the other. */
export const ARC: Course = {
  from: 0.92,
  to: 2.08,
  lowest: 0.325,
  highest: 0.385,
}
/** The room a corona needs, its glow with it. */
export const CORONA_REACH = 0.9
/** Where the rays of the ring begin that its stars stand on. */
const RIM = 0.51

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
/** A phrase of fewer stars than this is a crumb: a faint dot in the ring. */
const PHRASE = 5
/** This many stars from its ends a phrase has its full weight. With a long note
 * at the very end, a line would have a head. */
const TAPER = 5
/** Over a portrait a voice has fewer stars, so that each of them can be seen:
 * one for every step of this many. */
const ARC_STEPS = 76
/** And only the phrases that are long enough to be a line. */
const LINE = 3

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
export const HIT: StarLook = {
  color: LIGHT.gold,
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
/** What a phone heard, in the blue of the orb. */
const HEARD: StarLook = {
  color: LIGHT.blue,
  later: LIGHT.violet,
  bright: 1,
  line: '128,190,255',
  glow: LIGHT.blue,
  core: '#e2f0ff',
  ray: 0.34,
  shine: 0.85,
}

export interface CoronaStar {
  /** The share of the way round at which it lights up. */
  at: number
  x: number
  y: number
  light: StarLook
  /** 1 for the middle of a long note, less for a passing one, and nothing at
   * the ends of a phrase. */
  weight: number
  /** The star before it is of the same phrase. */
  joined: boolean
  /** How many stars that phrase has. */
  phrase: number
}

/** A star's place in its phrase: how many that has, and how many of them are
 * between the star and the nearer end. */
interface Place {
  phrase: number
  inside: number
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

/** 1 inside a phrase, and nothing at its ends. */
const thinned = ({ phrase, inside }: Place): number =>
  Math.min(1, inside / Math.min(TAPER, phrase / 3))

function placesOf(joined: readonly boolean[]): Place[] {
  const places: Place[] = []
  let from = 0
  for (let n = 1; n <= joined.length; n += 1) {
    if (joined[n]) continue
    for (let at = from; at < n; at += 1)
      places.push({ phrase: n - from, inside: Math.min(at - from, n - 1 - at) })
    from = n
  }
  return places
}

/** A voice round the orb. `isGold` where the orb is: a phone doesn't know which
 * notes were right, but it knows the score. */
export function coronaStars(
  points: readonly PrintPoint[],
  isGold = false,
  course: Course = RING,
): CoronaStar[] {
  if (points.length === 0) return []
  const [low, high] = rangeOf(points)
  const phrase = SAME_PHRASE * stepOf(points)
  const joins = (n: number): boolean =>
    points[n - 1] !== undefined &&
    points[n] !== undefined &&
    points[n][0] - points[n - 1][0] <= phrase &&
    Math.abs(points[n][1] - points[n - 1][1]) <= WIDEST_STEP
  const places = placesOf(points.map((_, n) => joins(n)))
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
    const turn = Math.PI * (course.from + at * (course.to - course.from))
    const out = course.lowest + (course.highest - course.lowest) * up
    return {
      at,
      x: Math.cos(turn) * out,
      y: Math.sin(turn) * out,
      light: hit === null ? (isGold ? HIT : HEARD) : hit === 1 ? HIT : MISS,
      weight: weightOf(points, n, phrase) * thinned(places[n]),
      joined: joins(n),
      phrase: places[n].phrase,
    }
  })
}

/** A voice in so many steps at most: the middle pitch of each. */
function summedUp(points: readonly PrintPoint[], steps: number): PrintPoint[] {
  const heard: PrintPoint[][] = []
  for (const point of points) {
    const step = Math.min(steps - 1, Math.floor(point[0] * steps))
    if (heard[step] === undefined) heard[step] = []
    heard[step].push(point)
  }
  const sums: PrintPoint[] = []
  heard.forEach((here, step) => {
    const midis = here.map(([, midi]) => midi).sort((a, b) => a - b)
    const hits = here.filter(([, , hit]) => hit === 1).length
    const hit = here[0][2] === null ? null : hits * 2 >= here.length ? 1 : 0
    sums.push([(step + 0.5) / steps, midis[midis.length >> 1], hit])
  })
  return sums
}

/** The same voice over a portrait, as on the app's card: single stars on a thin
 * thread, without the crumbs. */
export function arcStars(points: readonly PrintPoint[]): CoronaStar[] {
  return coronaStars(summedUp(points, ARC_STEPS), false, ARC).filter(
    ({ phrase }) => phrase >= LINE,
  )
}

/** The ray a star of the ring stands on, from the rim outwards. */
function paintRay(
  { ctx, scale }: Sky,
  { x, y, light }: CoronaStar,
  strong = 1,
): void {
  const away = Math.sqrt(x * x + y * y)
  const [footX, footY] = [(x / away) * RIM * scale, (y / away) * RIM * scale]
  const ray = ctx.createLinearGradient(footX, footY, x * scale, y * scale)
  ray.addColorStop(0, `rgba(${light.line},0)`)
  ray.addColorStop(1, `rgba(${light.line},${light.ray * strong})`)
  ctx.beginPath()
  ctx.moveTo(footX, footY)
  ctx.lineTo(x * scale, y * scale)
  ctx.lineWidth = Math.max(1, 0.0026 * scale)
  ctx.strokeStyle = ray
  ctx.stroke()
}

/** The line from the star before this one. */
function paintThread(
  { ctx, scale }: Sky,
  [before, star]: readonly [CoronaStar, CoronaStar],
  width: number,
  strong: number,
): void {
  ctx.beginPath()
  ctx.moveTo(before.x * scale, before.y * scale)
  ctx.lineTo(star.x * scale, star.y * scale)
  ctx.lineCap = 'round'
  ctx.lineWidth = width
  ctx.strokeStyle = `rgba(${star.light.line},${strong})`
  ctx.stroke()
}

/** A star, its glow and its core that far across to each side. */
function paintStar(
  sky: Sky,
  { x, y, light }: CoronaStar,
  { glow, core, strong }: { glow: number; core: number; strong: number },
): void {
  const { ctx, scale } = sky
  paintLight(sky, { x, y, radius: glow }, light.glow, light.shine * strong)
  ctx.globalAlpha = strong
  ctx.beginPath()
  ctx.arc(x * scale, y * scale, Math.max(0.7, core * scale), 0, 2 * Math.PI)
  ctx.fillStyle = light.core
  ctx.fill()
  ctx.globalAlpha = 1
}

/** Adds the stars from one to another to what is drawn already of a voice. */
export type PaintStars = (
  sky: Sky,
  stars: readonly CoronaStar[],
  from: number,
  to: number,
) => void

/** Round an orb. The sky's scale is its width here, and its middle the orb's. */
export const paintRing: PaintStars = (sky, stars, from, to) => {
  const { scale } = sky
  for (let n = from; n < to; n += 1) {
    const star = stars[n]
    if (star.phrase < PHRASE) {
      paintStar(sky, star, { glow: 0.02, core: 0.0026, strong: 0.35 })
      continue
    }
    paintRay(sky, star)
    if (star.joined) {
      const line = [stars[n - 1], star] as const
      paintThread(sky, line, 0.02 * scale, 0.12)
      paintThread(sky, line, Math.max(1, 0.0046 * scale), 0.75)
    }
    const { weight } = star
    const [glow, core] = [0.02 + 0.05 * weight, 0.0026 + 0.0042 * weight]
    paintStar(sky, star, { glow, core, strong: 1 })
  }
}

type Breath = readonly [from: CoronaStar, to: CoronaStar]

/** Where a ring has a gap: from the end of each phrase to the beginning of the
 * next, past the crumbs, and over the top from the last to the first. */
export function breathsOf(stars: readonly CoronaStar[]): Breath[] {
  const lines = stars.filter(({ phrase }) => phrase >= PHRASE)
  return lines
    .map((star, n): Breath => [lines[(n || lines.length) - 1], star])
    .filter(([, { joined }]) => !joined)
}

/** How strong the line is that goes on over one. */
const BREATH = 0.3

/** The way round the orb from one star to the next, however far that is. */
function paintBreath({ ctx, scale }: Sky, ends: Breath): void {
  const [from, to] = ends.map(({ x, y }) => ({
    turn: Math.atan2(y, x),
    out: Math.sqrt(x * x + y * y),
  }))
  const way = (to.turn - from.turn + 4 * Math.PI) % (2 * Math.PI)
  const steps = Math.ceil(way / 0.03)
  ctx.beginPath()
  for (let n = 0; n <= steps; n += 1) {
    const share = n / steps
    const turn = from.turn + way * share
    const out = from.out + (to.out - from.out) * ease(0, 1, share)
    ctx.lineTo(Math.cos(turn) * out * scale, Math.sin(turn) * out * scale)
  }
  ctx.lineCap = 'round'
  ctx.lineWidth = Math.max(1, 0.0046 * scale)
  ctx.strokeStyle = `rgba(${ends[0].light.line},${BREATH})`
  ctx.stroke()
}

/** Round an orb, for all the notes: one ring without a gap. A finer line goes
 * on over every breath as soon as both its ends are lit. */
export const paintWholeRing: PaintStars = (sky, stars, from, to) => {
  for (const ends of breathsOf(stars)) {
    const later = Math.max(...ends.map((star) => stars.indexOf(star)))
    if (later >= from && later < to) paintBreath(sky, ends)
  }
  paintRing(sky, stars, from, to)
}

/** Over a portrait. The sky's scale is its height, and its middle the head's.
 */
export const paintArc: PaintStars = (sky, stars, from, to) => {
  for (let n = from; n < to; n += 1) {
    const star = stars[n]
    if (star.joined)
      paintThread(
        sky,
        [stars[n - 1], star],
        Math.max(0.8, 0.0012 * sky.scale),
        0.34,
      )
    // Those on the note are the brighter and the larger ones.
    const size = star.light.shine * (0.55 + 0.65 * star.weight)
    paintStar(sky, star, { glow: 0.021 * size, core: 0.0036 * size, strong: 1 })
  }
}

/** How much of its way round a voice has come while the number counts up. */
const voiceShare = (now: number, countSec = COUNT_SEC): number =>
  countSec <= 0 ? 1 : ease(0, 1, now / countSec)

/** How far the light that draws a ring reaches back, in shares of its way. */
const SWEEP = 0.09
/** How strong its rays are against those that stay. */
const SWEEP_LIGHT = 2.4

/** The light that draws a ring: a fan of rays round the orb, brightest where
 * the voice has come to. It has no dot at the tip, which would be a head with
 * the line for a tail. */
export function paintSweep(
  sky: Sky,
  stars: readonly CoronaStar[],
  now: number,
  countSec = COUNT_SEC,
): void {
  const goes = 1 - ease(countSec - 0.05, countSec + 0.25, now)
  if (goes === 0) return
  const share = voiceShare(now, countSec)
  for (const star of stars) {
    const near = 1 - (share - star.at) / SWEEP
    if (near > 0 && near <= 1)
      paintRay(sky, star, SWEEP_LIGHT * near * near * goes)
  }
}

/** Adds the stars the song has come to by now, and says how many there are. */
export function paintUntil(
  sky: Sky,
  stars: readonly CoronaStar[],
  lit: number,
  now: number,
  paint: PaintStars,
  countSec = COUNT_SEC,
): number {
  let next = lit
  const share = voiceShare(now, countSec)
  while (next < stars.length && stars[next].at <= share) next += 1
  if (next > lit) paint(sky, stars, lit, next)
  return next
}
