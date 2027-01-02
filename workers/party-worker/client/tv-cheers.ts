// ============================================================
// Party TV cheers — whose light goes up, when and where
// ============================================================
//
// Every cheer goes up as a light (cheer-light.ts) in its guest's own colour.
// The lights lie behind the page's words, on a canvas of their own, and never
// over a video: they open in the sky above it, and that canvas ends where the
// video begins. Our own stage draws them itself, between the notes and the lyrics:
// a canvas over all of it would cost a TV more than they do.
//
// Each screen has a few places for them, and a light takes the next free one.
//
// Tests: tv-cheers.test.ts.

import type { Fan } from '../src/set-list'
import { sharesOf } from '../src/set-list'
import type { CheerLight } from './cheer-light'
import { FURTHEST, OPEN, paintCheer, paintStill, RISE } from './cheer-light'
import { byId, movesLess } from './common'
import { lightOf } from './guest-light'
import type { PaintBehind } from './stage-api'

export const MOST_WAITING = 8
/** A frame of our stage that takes longer, in seconds, is a slow one: a TV that
 * can't keep up with the song gets fewer lights with it. */
const SLOW_FRAME = 0.028
const FEW_FLYING = 2
/** So far apart they leave, in seconds. */
const APART = 0.09
/** So long one waits for its turn. */
const PATIENCE = 3
/** Lines of the canvas at most, and pictures a second: light is soft, and half
 * of a TV's own rate leaves the other half to what else is on. */
const LINES = 1080
const RATE = 30

/** A light still to go up, and since when. */
export interface Waiting {
  guestId: string
  since: number
}

/** Puts some more of a guest's in the line. Nobody's only one is left out for
 * another's second: whoever has the most waiting gives one up. */
export function joinLine(
  line: readonly Waiting[],
  guestId: string,
  n: number,
  now: number,
): Waiting[] {
  const next = [...line]
  for (let tap = 0; tap < n; tap += 1) {
    next.push({ guestId, since: now })
    if (next.length > MOST_WAITING) next.splice(leastMissed(next), 1)
  }
  return next
}

/** The last light of the guest with the most of them. */
function leastMissed(line: readonly Waiting[]): number {
  const counts: Record<string, number> = {}
  for (const { guestId } of line) counts[guestId] = (counts[guestId] ?? 0) + 1
  let at = 0
  line.forEach(({ guestId }, n) => {
    if (counts[guestId] >= counts[line[at].guestId]) at = n
  })
  return at
}

// ── Where they open ──────────────────────────────────────────

/** A place for one light: its middle, and how far below that it starts. */
type Spot = readonly [x: number, y: number, way: number]

/** The places for lights on one screen, in pixels of its canvas: one for each,
 * clear of each other and of the words, inside the 5% at the edges that a TV may
 * cut off. */
export interface Air {
  /** Lights that left on another screen are gone. */
  name: string
  /** They are taken in this order, and the first `most` of them only. */
  spots: readonly Spot[]
  most: number
  /** How far a light reaches there. */
  reach: number
  /** The size of a star on its way up. */
  spark: number
  /** Where the canvas ends. */
  floor: number
}

interface Size {
  width: number
  height: number
}

const airOf = (name: string, air: Omit<Air, 'name' | 'most'>): Air => ({
  ...air,
  name,
  most: air.spots.length,
})

/** The corners at the bottom, two on each side. */
function corners(name: string, { width, height }: Size, down: number): Air {
  const way = (1.12 - down) * height
  const spots = [0.0945, 0.9055, 0.186, 0.814].map(
    (across): Spot => [across * width, down * height, way],
  )
  const reach = Math.min(0.047 * width, 0.0835 * height)
  return airOf(name, { spots, reach, spark: 0.021 * height, floor: height })
}

/** On our stage: beside the line that comes next, which is so wide. The notes
 * are above, and the line that is sung goes from one side to the other. */
export function airOnStage(size: Size, nextWidth: number): Air {
  const air = corners('stage', size, 0.915)
  const [inner] = air.spots[2]
  const isLong = inner + air.reach > (size.width - nextWidth) / 2
  return isLong ? { ...air, most: 2 } : air
}

/** The same with a score, where the singer's portrait has the side. */
export const airUnderScore = (size: Size): Air => corners('score', size, 0.862)

/** Where a video is that has the queue beside it. */
export type Video = Record<'left' | 'right' | 'top', number>

/** In the sky over the video: they come out from behind it. */
export function airOver({ left, right, top }: Video): Air {
  const lane = (right - left) / 3
  const spots = [0.5, 2.5, 1.5].map(
    (n): Spot => [left + n * lane, 0.635 * top, 0.765 * top],
  )
  const reach = Math.min(0.335 * top, 0.45 * lane)
  return airOf('beside', { spots, reach, spark: 0.1 * top, floor: 2 * top })
}

/** Left and right of a count, as large as a score's fireworks. */
export function airAtCount({ width, height }: Size): Air {
  const [left, right] = [0.154 * width, 0.846 * width]
  // One for above starts over the light below, and doesn't go up through it.
  const high = [0.293 * height, 0.19 * height] as const
  const low = [0.664 * height, 0.366 * height] as const
  const spots: Spot[] = [
    [left, ...high],
    [right, ...low],
    [left, ...low],
    [right, ...high],
  ]
  const reach = Math.min(0.18 * height, 0.101 * width)
  return airOf('count', { spots, reach, spark: 0.04 * height, floor: height })
}

/** At the end of the night: the upper left. The last fireworks have the other
 * side, and the songs all that is below. */
export function airAtNight({ width, height }: Size): Air {
  const spots = [0.104, 0.318, 0.211].map(
    (across): Spot => [across * width, 0.235 * height, 0.15 * height],
  )
  const reach = Math.min(0.086 * height, 0.0485 * width)
  return airOf('night', { spots, reach, spark: 0.022 * height, floor: height })
}

// ── In the air ───────────────────────────────────────────────

/** How far aside of its place one may start, in shares of its reach. */
const SWAY = 0.25
/** One that is open makes room for the next light within so many seconds, before
 * that gets there. */
const MAKE_ROOM = 0.2
/** A place is taken for so long: then its light has all but gone out, and is
 * gone by the time the next one gets there. */
const BUSY = RISE + OPEN - MAKE_ROOM

/** A light in the air, a little aside of its place. */
interface Flying {
  guestId: string
  since: number
  /** When it began to make room. */
  leaves: number
  spot: number
  aside: readonly [x: number, y: number]
  drift: number
  size: number
  seed: number
}

/** The lights in the air and those in the line, whoever draws them. */
export interface Flight {
  up(guestId: string, n: number, now: number): void
  isOver(): boolean
  /** Sends up who's next, and paints all there are. */
  paint(ctx: CanvasRenderingContext2D, air: Air, now: number): void
}

function lookOf(light: Flying, air: Air, now: number): CheerLight {
  const [across, down, way] = air.spots[light.spot]
  const y = down + light.aside[1] * air.reach
  return {
    color: lightOf(light.guestId),
    x: across + light.aside[0] * air.reach,
    y,
    reach: air.reach * light.size,
    way,
    drift: light.drift * air.reach,
    spark: air.spark,
    floor: air.floor - y,
    strength: Math.min(1, 1 - (now - light.leaves) / MAKE_ROOM),
    seed: light.seed,
  }
}

const isGone = ({ since, leaves }: Flying, now: number): boolean =>
  now - since >= RISE + OPEN || now - leaves >= MAKE_ROOM

export function createFlight(): Flight {
  let line: Waiting[] = []
  let flying: Flying[] = []
  let over = ''
  let lastLeft = 0
  let lastSpot = -1

  /** Those it is true of go now. */
  function makeRoom(isInTheWay: (light: Flying) => boolean, now: number): void {
    for (const light of flying)
      if (light.leaves > now && isInTheWay(light)) light.leaves = now
  }

  /** The next place that is free by the time a light gets there. */
  function freeSpot({ most }: Air, now: number): number {
    for (let n = 1; n <= most; n += 1) {
      const spot = (lastSpot + n) % most
      const isTaken = flying.some(
        (light) => light.spot === spot && now - light.since < BUSY,
      )
      if (!isTaken) return spot
    }
    return -1
  }

  function launch(guestId: string, spot: number, now: number): void {
    lastLeft = now
    lastSpot = spot
    makeRoom((light) => light.spot === spot, now)
    const size = 0.84 + 0.16 * Math.random()
    // A small one stays inside the place of the largest.
    const give = (): number => FURTHEST * (1 - size) * (2 * Math.random() - 1)
    flying.push({
      guestId,
      since: now,
      leaves: Infinity,
      spot,
      aside: [give(), give()],
      drift: SWAY * (2 * Math.random() - 1),
      size,
      seed: Math.random(),
    })
  }

  return {
    up(guestId, n, now) {
      line = joinLine(line, guestId, n, now)
    },
    isOver: () => line.length === 0 && flying.length === 0,
    paint(ctx, air, now) {
      flying =
        over === air.name ? flying.filter((light) => !isGone(light, now)) : []
      if (over !== air.name) lastSpot = -1
      over = air.name
      // The words have grown, and are where some places were.
      makeRoom(({ spot }) => spot >= air.most, now)
      // There may have been no place for them since: too late now.
      line = line.filter(({ since }) => now - since < PATIENCE)
      const [next, ...others] = line
      const spot = freeSpot(air, now)
      if (next !== undefined && spot >= 0 && now - lastLeft >= APART) {
        line = others
        launch(next.guestId, spot, now)
      }
      const paintOne =
        flying.length > 0 && movesLess() ? paintStill : paintCheer
      for (const light of flying)
        paintOne(ctx, lookOf(light, air, now), now - light.since)
    },
  }
}

// ── On the page ──────────────────────────────────────────────

export interface CheerLights {
  /** So many lights of a guest go up, if there is a place for them now. */
  up(guestId: string, n: number): void
  /** Our own stage has the screen, and calls this for every frame of it. */
  paintOnStage: PaintBehind
  /** A night's cheers once more, however often the page is drawn. */
  encore(fans: readonly Fan[]): void
}

const seconds = (): number => performance.now() / 1000

/** The lights at the end of a night, and how far apart, in milliseconds: each
 * finds its place dark. */
const ENCORE = 8
export const ENCORE_MS = 700

/** The sky over a video that has the queue beside it. */
const skyOver = (): Video => byId('player-wrap').getBoundingClientRect()

/** As much of the page as the lights may have: all of it, or that sky. */
function giveRoom({ style }: HTMLElement, video: Video | null): void {
  const px = (size: number): string => `${Math.floor(size)}px`
  const left = video === null ? '' : px(video.left)
  const width = video === null ? '' : px(video.right - video.left)
  const height = video === null ? '' : px(video.top)
  if (style.left !== left) style.left = left
  if (style.width !== width) style.width = width
  if (style.height !== height) style.height = height
}

/** The places on this screen of the page. */
function airOnPage(size: Size): Air {
  const { classList } = document.body
  if (classList.contains('screen-playing')) {
    const { width, height } = size
    return airOver({ left: 0, right: width, top: height })
  }
  if (classList.contains('screen-ended')) return airAtNight(size)
  return byId('score').classList.contains('is-cheered')
    ? airAtCount(size)
    : airUnderScore(size)
}

export function createCheerLights(): CheerLights {
  const flight = createFlight()
  let isRunning = false
  let lastPicture = 0
  let lastFrame = 0
  /** How long a frame of the stage takes, evened out. */
  let pace = 0
  let isNight = false

  function up(guestId: string, n: number): void {
    flight.up(guestId, n, seconds())
    if (isRunning) return
    isRunning = true
    window.requestAnimationFrame(draw)
  }

  /** False where the page has no place for them now (#lights in tv.css). */
  function drawOnPage(now: number): boolean {
    const canvas = byId<HTMLCanvasElement>('lights')
    const isPlaying = document.body.classList.contains('screen-playing')
    giveRoom(canvas, isPlaying ? skyOver() : null)
    const { offsetWidth, offsetHeight } = canvas
    const ctx = canvas.getContext('2d')
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      LINES / Math.max(1, window.innerHeight),
    )
    const width = Math.round(offsetWidth * ratio)
    const height = Math.round(offsetHeight * ratio)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    if (ctx === null || width === 0) return false
    ctx.clearRect(0, 0, width, height)
    flight.paint(ctx, airOnPage({ width, height }), now)
    return true
  }

  function draw(): void {
    const now = seconds()
    const picture = Math.floor(now * RATE)
    if (picture !== lastPicture) {
      lastPicture = picture
      isRunning = drawOnPage(now) && !flight.isOver()
    }
    if (isRunning) window.requestAnimationFrame(draw)
  }

  return {
    up,
    encore(fans) {
      if (isNight) return
      isNight = true
      sharesOf(fans, ENCORE).forEach((guestId, n) =>
        window.setTimeout(() => up(guestId, 1), n * ENCORE_MS),
      )
    },
    paintOnStage(ctx, size, nextWidth) {
      const now = seconds()
      const took = now - lastFrame
      lastFrame = now
      pace = took < 0.5 ? 0.9 * pace + 0.1 * took : 0
      if (flight.isOver()) return
      const air = airOnStage(size, nextWidth)
      if (pace > SLOW_FRAME) air.most = FEW_FLYING
      flight.paint(ctx, air, now)
    },
  }
}
