// ============================================================
// Party TV cheers — the lights the others send up
// ============================================================
//
// Every cheer rises as a light in its guest's own colour (cheer-light.ts) and
// opens as a small firework. Where they may fly is the page's business
// (.cheer-zone in tv.css): never over a video, and beside the words of our own
// songs. A TV draws a song at the same time, so they have to cost next to
// nothing: a light and its burst are painted only once for each colour, the
// burst frame by frame as the first one opens, and copied from then on.
//
// Tests: tv-cheers.test.ts.

import { lightOf } from './cheer-light'
import { movesLess } from './common'
import type { Rgb } from './fireworks'
import { ballShell, BRUSH, ease, LIGHT, paintShell, softLight, } from './fireworks'

/** In the air at once, and waiting to go up. */
export const MOST_FLYING = 8
export const MOST_WAITING = 8
/** A frame of our stage that takes longer, in seconds, is a slow one: a TV that
 * can't keep up with the song gets fewer lights with it. */
const SLOW_FRAME = 0.028
const FEW_FLYING = 3
/** So far apart they leave, in seconds. */
const APART = 0.09
/** So long one waits for its turn, */
const PATIENCE = 2
/** rises, and is open. */
const RISE = 0.8
const OPEN = 1.25
const FRAMES = 30
/** Frames in a row of the sheet, and pixels to each. */
const ROW = 6
const CELL = 176
/** How far a burst reaches: in heights of its zone, and at most in widths. */
const REACH = 0.15
const REACH_ACROSS = 0.48
/** Pixels to a zone's height at most, and pictures a second: light is soft,
 * and half of a TV's own rate leaves the other half to the song. */
const TALL = 720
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

// ── A burst, frame by frame ──────────────────────────────────

interface Sheet {
  canvas: HTMLCanvasElement
  /** Frames painted so far: they come one after the other. */
  done: number
}
const sheets: Record<string, Sheet | undefined> = {}

function sheetOf(color: Rgb): Sheet {
  const key = color.join()
  const known = sheets[key]
  if (known !== undefined) return known
  const canvas = document.createElement('canvas')
  canvas.width = ROW * CELL
  canvas.height = Math.ceil(FRAMES / ROW) * CELL
  const sheet = { canvas, done: 0 }
  sheets[key] = sheet
  return sheet
}

const cornerOf = (frame: number): [x: number, y: number] => [
  (frame % ROW) * CELL,
  Math.floor(frame / ROW) * CELL,
]

/** The sheet, painted up to a frame. */
function paintedTo(color: Rgb, frame: number): HTMLCanvasElement {
  const sheet = sheetOf(color)
  if (sheet.done > frame) return sheet.canvas
  const ctx = sheet.canvas.getContext('2d')
  if (ctx === null) return sheet.canvas
  // Its middle a little high, as sparks fall.
  const shell = ballShell(
    'flower',
    { x: 0.5, y: 0.47, size: 0.44 },
    [
      { count: 46, color, bright: 1 },
      { count: 18, color: LIGHT.white, later: color, reach: 0.5, life: 0.8 },
    ],
    0.37,
  )
  for (; sheet.done <= frame; sheet.done += 1) {
    const [x, y] = cornerOf(sheet.done)
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, CELL, CELL)
    ctx.clip()
    ctx.translate(x, y)
    ctx.globalCompositeOperation = 'lighter'
    // As thick as the sparks of a shell this large on a whole TV.
    const sky = { ctx, scale: CELL, detail: 1, grain: 3.2, brush: BRUSH }
    paintShell(sky, shell, 0.03 + (sheet.done / FRAMES) * OPEN)
    ctx.restore()
  }
  return sheet.canvas
}

// ── A light on its way up ────────────────────────────────────

/** Its head at the top, as wide as the picture, and what it trails below. */
const TAIL_WIDE = 48
const TAIL_TALL = 240
const tails: Record<string, HTMLCanvasElement | undefined> = {}

function tailOf(color: Rgb): HTMLCanvasElement {
  const key = color.join()
  const known = tails[key]
  if (known !== undefined) return known
  const canvas = document.createElement('canvas')
  canvas.width = TAIL_WIDE
  canvas.height = TAIL_TALL
  tails[key] = canvas
  const ctx = canvas.getContext('2d')
  if (ctx === null) return canvas
  const half = TAIL_WIDE / 2
  ctx.globalCompositeOperation = 'lighter'
  const spots = 40
  for (let n = spots; n > 0; n -= 1) {
    const share = n / spots
    const radius = half * 0.62 * (1 - 0.8 * share)
    const y = half + share * (TAIL_TALL - half - radius)
    spot(ctx, color, { x: half, y, radius }, 0.34 * (1 - share) * (1 - share))
  }
  spot(ctx, color, { x: half, y: half, radius: half }, 1)
  spot(ctx, LIGHT.white, { x: half, y: half, radius: half * 0.45 }, 1)
  return canvas
}

// ── In the air ───────────────────────────────────────────────

/** A part of a canvas that lights fly in. */
interface Field {
  ctx: CanvasRenderingContext2D
  left: number
  width: number
  height: number
}

/** A light in the air. Its places are shares of its field, and `reach` a share
 * of the field's height. */
interface Light {
  color: Rgb
  since: number
  field: number
  x: number
  y: number
  reach: number
  /** How far aside it started. */
  drift: number
  isMirrored: boolean
}

/** The lights in the air and those in the line, whoever draws them. */
export interface Flight {
  up(guestId: string, n: number, now: number): void
  isOver(): boolean
  /** Sends up who's next, up to so many at once, and paints all there are. */
  paint(fields: readonly Field[], now: number, most: number): void
}

export function createFlight(): Flight {
  let line: Waiting[] = []
  let flying: Light[] = []
  let lastLeft = 0
  let lastField = 0

  function launch({ guestId }: Waiting, fields: readonly Field[]): void {
    lastField = (lastField + 1) % fields.length
    const { width, height } = fields[lastField]
    const reach = Math.min(REACH, (REACH_ACROSS * width) / height)
    const aside = (reach * height) / width
    flying.push({
      color: lightOf(guestId),
      since: lastLeft,
      field: lastField,
      x: aside + Math.random() * Math.max(0, 1 - 2 * aside),
      y: 0.16 + 0.4 * Math.random(),
      reach: reach * (0.82 + 0.18 * Math.random()),
      drift: (Math.random() - 0.5) * aside,
      isMirrored: Math.random() < 0.5,
    })
  }

  return {
    up(guestId, n, now) {
      line = joinLine(line, guestId, n, now)
    },
    isOver: () => line.length === 0 && flying.length === 0,
    paint(fields, now, most) {
      flying = flying.filter(({ since }) => now - since < RISE + OPEN)
      // There may have been no place for them since: too late now.
      line = line.filter(({ since }) => now - since < PATIENCE)
      if (flying.length < most && now - lastLeft >= APART) {
        const [next, ...others] = line
        if (next !== undefined) {
          line = others
          lastLeft = now
          launch(next, fields)
        }
      }
      const isStill = flying.length > 0 && movesLess()
      for (const light of flying) {
        const field = fields[light.field % fields.length]
        const age = now - light.since
        field.ctx.save()
        field.ctx.globalCompositeOperation = 'lighter'
        field.ctx.translate(field.left + light.x * field.width, 0)
        if (isStill) paintGlow(light, field, age)
        else if (age < RISE) paintRise(light, field, age)
        else paintBurst(light, field, age - RISE)
        field.ctx.restore()
      }
    },
  }
}

function spot(
  ctx: CanvasRenderingContext2D,
  color: Rgb,
  { x, y, radius }: { x: number; y: number; radius: number },
  strength: number,
): void {
  if (strength <= 0.01) return
  ctx.globalAlpha = Math.min(1, strength)
  ctx.drawImage(
    softLight(color),
    x - radius,
    y - radius,
    2 * radius,
    2 * radius,
  )
  ctx.globalAlpha = 1
}

/** Asked for less movement: it only lights up where it would open. */
function paintGlow(light: Light, { ctx, height }: Field, age: number): void {
  const strength = ease(0, 0.4, age) * (1 - ease(0.8, RISE + OPEN, age))
  const place = { x: 0, y: light.y * height, radius: light.reach * height }
  spot(ctx, light.color, place, strength)
}

/** How far the tail reaches when it leaves: in heights of its field. */
const TAIL_REACH = 0.34

function paintRise(light: Light, field: Field, age: number): void {
  const { ctx, width, height } = field
  const share = age / RISE
  // Fast at first, and all but standing when it opens.
  const left = 1 - share
  const way = (1 - light.y) * height
  const drift = light.drift * width
  const wide = light.reach * height * 0.42
  const tall = Math.max(wide, TAIL_REACH * height * left)
  ctx.globalAlpha = 1 - 0.7 * ease(0.7, 1, share)
  ctx.translate(
    drift * left * left,
    light.y * height + way * left * left - wide / 2,
  )
  // It leans the way it came.
  ctx.transform(1, 0, drift / way, 1, 0, 0)
  ctx.drawImage(tailOf(light.color), -wide / 2, 0, wide, tall)
}

function paintBurst(light: Light, { ctx, height }: Field, age: number): void {
  const { color, isMirrored } = light
  const frame = Math.min(FRAMES - 1, Math.floor((age / OPEN) * FRAMES))
  const sheet = paintedTo(color, frame)
  const [left, top] = cornerOf(frame)
  const reach = light.reach * height
  const y = light.y * height
  spot(ctx, color, { x: 0, y, radius: reach * 1.3 }, 0.55 * Math.exp(-age * 7))
  // The shell is 0.44 of a cell, its middle at 0.47.
  const side = reach / 0.44
  if (isMirrored) ctx.scale(-1, 1)
  const at = [-side / 2, y - side * 0.47, side, side] as const
  ctx.drawImage(sheet, left, top, CELL, CELL, ...at)
}

// ── On the page ──────────────────────────────────────────────

export interface CheerLights {
  /** So many lights of a guest go up, if there is a place for them now. */
  up(guestId: string, n: number): void
  /** Our own stage has the screen, and draws them itself, along its edges:
   * a canvas of their own over all of it would cost a TV more than they do. */
  paintOver(
    ctx: CanvasRenderingContext2D,
    size: { width: number; height: number },
  ): void
}

/** How wide each edge of our stage is, in shares of it. */
const EDGE = 0.11

const seconds = (): number => performance.now() / 1000

export function createCheerLights(): CheerLights {
  const flight = createFlight()
  let zones: { host: HTMLElement; canvas: HTMLCanvasElement }[] = []
  let isRunning = false
  let lastPicture = 0
  let lastFrame = 0
  /** How long a frame of the stage takes, evened out. */
  let pace = 0

  /** The places there are for them on this screen, each wiped, and as large as
   * it is now. */
  function openFields(): Field[] {
    if (zones.length === 0) {
      const hosts = document.querySelectorAll<HTMLElement>('.cheer-zone')
      zones = Array.prototype.map.call(hosts, (host: HTMLElement) => ({
        host,
        canvas: host.appendChild(document.createElement('canvas')),
      })) as typeof zones
    }
    const fields: Field[] = []
    for (const { host, canvas } of zones) {
      const ctx = canvas.getContext('2d')
      if (ctx === null || host.offsetWidth === 0) continue
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        TALL / Math.max(1, host.offsetHeight),
      )
      const width = Math.round(host.offsetWidth * ratio)
      const height = Math.round(host.offsetHeight * ratio)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      ctx.clearRect(0, 0, width, height)
      fields.push({ ctx, left: 0, width, height })
    }
    return fields
  }

  function draw(): void {
    const now = seconds()
    const picture = Math.floor(now * RATE)
    if (picture !== lastPicture) {
      lastPicture = picture
      const fields = openFields()
      isRunning = fields.length > 0 && !flight.isOver()
      if (fields.length > 0) flight.paint(fields, now, MOST_FLYING)
    }
    if (isRunning) window.requestAnimationFrame(draw)
  }

  return {
    up(guestId, n) {
      flight.up(guestId, n, seconds())
      if (isRunning) return
      isRunning = true
      window.requestAnimationFrame(draw)
    },
    paintOver(ctx, { width, height }) {
      const now = seconds()
      const took = now - lastFrame
      lastFrame = now
      pace = took < 0.5 ? 0.9 * pace + 0.1 * took : 0
      if (flight.isOver()) return
      const edge = { ctx, width: EDGE * width, height }
      flight.paint(
        [
          { ...edge, left: 0 },
          { ...edge, left: width - edge.width },
        ],
        now,
        pace > SLOW_FRAME ? FEW_FLYING : MOST_FLYING,
      )
    },
  }
}
