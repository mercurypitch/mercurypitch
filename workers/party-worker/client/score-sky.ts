// ============================================================
// Party score sky — what happens around a score
// ============================================================
//
// The singer's voice draws itself round the orb while the number counts up
// (voice-corona.ts). When it lands, the voice lets go of its stars, and
// fireworks open left and right of it: the better the score, the more of them.
// Each lights up a portrait from the app's voiceprints, which comes out of the
// dark with the flash and sinks back as the sparks go out.
//
// What burns is drawn on one canvas, the corona on another. Portraits and the
// light a shell throws on the sky are layers of their own: a TV only fades and
// stretches those, which its graphics chip does for nothing.

import { onceDrawn } from './common'
import type { Rgb, Sky } from './fireworks'
import { CLIMB, ease, lifeOf, LIGHT, paintLight, paintRocket, paintShell, scatterShell, softLight, } from './fireworks'
import type { Ground, PlannedFace, PlannedShell, Scene } from './score-show'
import { COUNT_SEC, cuesFor, planShow, spotsFor, VOICE_FROM, } from './score-show'
import type { CoronaStar } from './voice-corona'
import { CORONA_REACH, coronaStars, paintStars } from './voice-corona'
import type { VoicePrint } from './voice-print'

export interface SkyShow {
  scene: Scene
  /** The orb the voice goes round, if there is one. */
  orb: HTMLElement | null
  score: number
  /** The voice, and whose portraits go with it; null where nobody heard it. */
  print: VoicePrint | null
  /** Words that sparks may not get in the way of. */
  quiet: readonly HTMLElement[]
}

// ── Portraits ────────────────────────────────────────────────

/** A portrait's own shape, and the middle of the light on it, from the top
 * (scripts/melt-faces.mjs). */
const FACE_SHAPE = 580 / 720
const FACE_MIDDLE = 0.44

interface Face extends PlannedFace {
  picture: HTMLImageElement
  ready: boolean
}

/** Puts a portrait where it will come out. One that isn't here in time is
 * left out. */
function hang(host: HTMLElement, face: PlannedFace, tall: number): Face {
  const picture = document.createElement('img')
  const made: Face = { ...face, picture, ready: false }
  const height = face.spot.size * tall
  const width = height * FACE_SHAPE
  picture.className = 'sky-face'
  picture.alt = ''
  picture.style.width = `${width}px`
  picture.style.height = `${height}px`
  picture.style.left = `${face.spot.x * tall - width / 2}px`
  picture.style.top = `${face.spot.y * tall - height * FACE_MIDDLE}px`
  picture.onload = () => {
    made.ready = true
  }
  picture.src = `/party/build/faces/${face.name}.webp`
  host.appendChild(picture)
  return made
}

/** How bright a portrait is, `age` seconds after its light came on. */
function faceGlow({ lasts, flash, spot }: PlannedFace, age: number): number {
  if (age < 0 || age > lasts) return 0
  const goes = 1 - ease(lasts * 0.5, lasts, age)
  if (!flash) return spot.light * 0.46 * ease(0, 0.9, age) * goes
  return (
    spot.light * ease(0, 0.2, age) * (0.42 + 0.44 * Math.exp(-age * 1.6)) * goes
  )
}

// ── Light on the sky ─────────────────────────────────────────

/** What the plum ground gives back of red, green and blue. */
const GROUND: Rgb = [0.62, 0.36, 0.9]

/** A light as this ground shows it. In its own colour, gold looks like mud. */
function onGround(color: Rgb): Rgb {
  const back = color.map((part, n) => part * GROUND[n])
  const most = Math.max(...back)
  const [r, g, b] = back.map((part) => Math.round((part * 255) / most))
  return [r, g, b]
}

/** Light that something throws on the sky about it, for a moment. */
interface Glow {
  layer: HTMLCanvasElement
  from: number
  lasts: number
  shine(age: number): number
}

interface Throw {
  x: number
  y: number
  radius: number
  color: Rgb
}

function hangGlow(
  host: HTMLElement,
  { x, y, radius, color }: Throw,
  tall: number,
  times: Pick<Glow, 'from' | 'lasts' | 'shine'>,
): Glow {
  const soft = softLight(onGround(color))
  const layer = addCanvas(host, 'sky-glow', soft.width, soft.height)
  layer.getContext('2d')?.drawImage(soft, 0, 0)
  const side = `${2 * radius * tall}px`
  layer.style.width = side
  layer.style.height = side
  layer.style.left = `${(x - radius) * tall}px`
  layer.style.top = `${(y - radius) * tall}px`
  return { ...times, layer }
}

/** A shell lights the air it opens in. */
const airShine = (age: number): number =>
  0.3 * Math.exp(-age * 2.2) * (1 - ease(0.5, 1.2, age))
/** And so does the number when it lands, all round the orb. */
const landingShine = (age: number): number =>
  0.8 * ease(0, 0.06, age) * Math.exp(-age * 4) * (1 - ease(0.7, 1.2, age))
const GLOW_SEC = 1.2

function hangGlows(
  host: HTMLElement,
  shells: readonly PlannedShell[],
  landing: OrbPlace | null,
  tall: number,
): Glow[] {
  const glows = shells.map(({ opensAt, shell }) =>
    hangGlow(
      host,
      {
        x: shell.x,
        y: shell.y,
        radius: shell.size * 1.9,
        color: shell.groups[0].color,
      },
      tall,
      { from: opensAt, lasts: GLOW_SEC, shine: airShine },
    ),
  )
  if (landing === null) return glows
  const { x, y, width } = landing
  const times = { from: COUNT_SEC, lasts: GLOW_SEC, shine: landingShine }
  return glows.concat(
    hangGlow(
      host,
      { x, y, radius: width * 2.1, color: LIGHT.gold },
      tall,
      times,
    ),
    hangGlow(
      host,
      { x, y, radius: width * 1.3, color: LIGHT.white },
      tall,
      times,
    ),
  )
}

// ── The show ─────────────────────────────────────────────────

export interface ScoreSky {
  /** Plays a show once for each `key`: drawing the page again mustn't start it
   * over. */
  play(key: string, show: SkyShow): void
  clear(): void
}

function movesLess(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function addCanvas(
  host: HTMLElement,
  className: string,
  width: number,
  height: number,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.className = className
  canvas.width = Math.round(width)
  canvas.height = Math.round(height)
  host.appendChild(canvas)
  return canvas
}

type OrbPlace = NonNullable<Ground['orb']>

/** Where the orb is, in heights of the sky. */
function placeOf(orb: HTMLElement, box: ClientRect): OrbPlace {
  const { left, top, width, height } = orb.getBoundingClientRect()
  return {
    x: (left + width / 2 - box.left) / box.height,
    y: (top + height / 2 - box.top) / box.height,
    width: width / box.height,
  }
}

/** A canvas of its own for the voice round the orb, its middle the orb's. */
function coronaSky(host: HTMLElement, orb: OrbPlace, tall: number): Sky | null {
  const side = orb.width * 2 * CORONA_REACH * tall
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  const canvas = addCanvas(host, 'sky-corona', side * ratio, side * ratio)
  canvas.style.width = `${side}px`
  canvas.style.height = `${side}px`
  canvas.style.left = `${orb.x * tall - side / 2}px`
  canvas.style.top = `${orb.y * tall - side / 2}px`
  const ctx = canvas.getContext('2d')
  if (ctx === null) return null
  ctx.translate(canvas.width / 2, canvas.height / 2)
  ctx.globalCompositeOperation = 'lighter'
  return { ctx, scale: orb.width * tall * ratio, detail: 1, grain: 1 }
}

/** How much of the light behind words goes, and how far round them. */
const HUSH = 0.82
const HUSH_REACH = 0.075

/** Where sparks have to dim, in pixels of their canvas. */
interface Hush {
  mask: HTMLCanvasElement
  left: number
  top: number
}

/** Pixels of a mask to one of the small picture it is stretched from. */
const HUSH_GRAIN = 6

/** A picture to lay over the sparks behind some words: solid there, and
 * nothing a little way off. It has their pixels one to one, because a set that
 * draws without its graphics chip takes long to stretch one in every frame. */
function hushOver(word: HTMLElement, box: ClientRect, ratio: number): Hush {
  // The words themselves: their box may be as wide as the page.
  const words = document.createRange()
  words.selectNodeContents(word)
  const place = words.getBoundingClientRect()
  const reach = (box.height * HUSH_REACH * ratio) / HUSH_GRAIN
  const width = (place.width * ratio) / HUSH_GRAIN
  const height = (place.height * ratio) / HUSH_GRAIN
  const small = document.createElement('canvas')
  small.width = Math.ceil(width + 2 * reach)
  small.height = Math.ceil(height + 2 * reach)
  const mask = document.createElement('canvas')
  mask.width = small.width * HUSH_GRAIN
  mask.height = small.height * HUSH_GRAIN
  const ctx = small.getContext('2d')
  if (ctx !== null) {
    const picture = ctx.createImageData(small.width, small.height)
    for (let y = 0, at = 3; y < small.height; y += 1) {
      const above = Math.max(reach - y, y - reach - height, 0)
      for (let x = 0; x < small.width; x += 1, at += 4) {
        const aside = Math.max(reach - x, x - reach - width, 0)
        const off = Math.sqrt(aside * aside + above * above) / reach
        picture.data[at] = 255 * HUSH * (1 - ease(0, 1, off))
      }
    }
    ctx.putImageData(picture, 0, 0)
    mask.getContext('2d')?.drawImage(small, 0, 0, mask.width, mask.height)
  }
  return {
    mask,
    left: Math.floor((place.left - box.left) * ratio - reach * HUSH_GRAIN),
    top: Math.floor((place.top - box.top) * ratio - reach * HUSH_GRAIN),
  }
}

/** The widest the sparks' canvas gets: they are soft, and a TV has to clear
 * and fill it for every frame. */
const SKY_WIDTH = 1280
/** A frame longer than this is a slow one. After a few in a row the sparks get
 * fewer and their canvas coarser, twice or three times if need be. */
const SLOW_FRAME_SEC = 0.026
const SLOW_FRAMES = 5
const LEAST_DETAIL = 0.4

/** On a phone fewer sparks do, and they are as thick as on a sky this many of
 * its pixels high. */
const PHONE_DETAIL = 0.6
const PHONE_GRAIN = 520

/** Takes everything down, and gives the canvases' memory back at once. */
function takeDown(host: HTMLElement, layers: readonly HTMLElement[]): void {
  for (const layer of layers) {
    if (layer instanceof HTMLCanvasElement) layer.width = layer.height = 0
    host.removeChild(layer)
  }
}

/** More than this, in pixels, and the orb is somewhere else. */
const MOVED = 2

export function createScoreSky(host: HTMLElement): ScoreSky {
  let playing: string | null = null
  /** Counts the shows, so that the frames of an old one know they are over. */
  let run = 0
  /** The voice, the orb it was drawn round, and where that was in a sky so
   * many pixels tall. */
  let voice: {
    orb: HTMLElement
    at: OrbPlace
    tall: number
    stars: readonly CoronaStar[]
  } | null = null

  const takeAllDown = (): void => {
    run += 1
    takeDown(host, Array.from(host.children) as HTMLElement[])
  }

  /** A page can move its orb: a phone on its side, one more line above it. The
   * voice goes along. The sparks don't come a second time. */
  function follow(): void {
    const box = host.getBoundingClientRect()
    if (voice === null || box.height === 0) return
    const { orb, at, tall, stars } = voice
    const now = placeOf(orb, box)
    const isThere = (['x', 'y', 'width'] as const).every(
      (side) => Math.abs(now[side] * box.height - at[side] * tall) <= MOVED,
    )
    if (isThere) return
    voice = { orb, at: now, tall: box.height, stars }
    takeAllDown()
    const sky = coronaSky(host, now, box.height)
    if (sky !== null) paintStars(sky, stars, 0, stars.length)
  }
  window.addEventListener('resize', follow)

  function start(show: SkyShow): void {
    const box = host.getBoundingClientRect()
    const tall = box.height
    if (tall === 0) return
    const mine = run
    const orb = show.orb === null ? null : placeOf(show.orb, box)
    const seed = Math.random()
    const plan = planShow(
      spotsFor(show.scene, {
        orb,
        wide: box.width / tall,
        reach: CORONA_REACH,
      }),
      cuesFor(show.scene, show.score),
      { faces: show.print === null ? null : show.print.faces, seed },
    )
    const stars =
      orb === null || show.print === null ? [] : coronaStars(show.print.points)
    if (show.orb !== null && orb !== null)
      voice = { orb: show.orb, at: orb, tall, stars }
    if (movesLess()) {
      stand(host, plan.faces[0], tall)
      if (orb === null) return
      const still = coronaSky(host, orb, tall)
      if (still !== null) paintStars(still, stars, 0, stars.length)
      return
    }

    const lands = show.score >= VOICE_FROM ? orb : null
    const faces = plan.faces.map((face) => hang(host, face, tall))
    const glows = hangGlows(host, plan.shells, lands, tall)
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      SKY_WIDTH / Math.max(1, box.width),
    )
    const [width, height] = [box.width * ratio, tall * ratio]
    const canvas = addCanvas(host, 'sky-sparks', width, height)
    const ctx = canvas.getContext('2d')
    if (ctx === null) return
    const isPhone = show.scene === 'card' || show.scene === 'best'
    const sky: Sky = {
      ctx,
      scale: height,
      detail: isPhone ? PHONE_DETAIL : 1,
      grain: isPhone ? PHONE_GRAIN / tall : 1,
    }
    const corona = orb === null ? null : coronaSky(host, orb, tall)
    const letGo =
      lands === null
        ? null
        : scatterShell({ ...lands, size: lands.width }, stars, seed)
    const hushes = show.quiet
      .filter((word) => word.offsetWidth > 0)
      .map((word) => hushOver(word, box, ratio))
    const ends = Math.max(
      COUNT_SEC + 2,
      ...plan.shells.map(({ opensAt, shell }) => opensAt + lifeOf(shell)),
      ...plan.faces.map((face) => face.from + face.lasts),
    )

    const drawSparks = (now: number): void => {
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.globalCompositeOperation = 'lighter'
      if (orb !== null) drawPen(sky, orb, stars, now)
      if (letGo !== null) paintShell(sky, letGo, now - COUNT_SEC)
      for (const { opensAt, shell } of plan.shells) {
        if (now < opensAt - CLIMB || now > opensAt + lifeOf(shell)) continue
        paintRocket(sky, shell, opensAt - now)
        paintShell(sky, shell, now - opensAt)
      }
      ctx.globalCompositeOperation = 'destination-out'
      const share = canvas.width / width
      for (const { mask, left, top } of hushes)
        ctx.drawImage(
          mask,
          left * share,
          top * share,
          mask.width * share,
          mask.height * share,
        )
    }

    let began = 0
    let lit = 0
    let last = 0
    let slow = 0
    const frame = (): void => {
      if (run !== mine) return
      if (began === 0) began = Date.now()
      const now = (Date.now() - began) / 1000
      if (now > ends) {
        // What is left is the voice round the orb, and nothing moves.
        takeDown(host, [
          canvas,
          ...faces.map((face) => face.picture),
          ...glows.map((glow) => glow.layer),
        ])
        return
      }
      slow = last > 0 && now - last > SLOW_FRAME_SEC ? slow + 1 : 0
      last = now
      if (slow >= SLOW_FRAMES && sky.detail > LEAST_DETAIL) {
        slow = 0
        sky.detail *= 0.7
        canvas.width = Math.round(canvas.width * 0.8)
        canvas.height = Math.round(canvas.height * 0.8)
        sky.scale = canvas.height
      }
      if (corona !== null) lit = drawCorona(corona, stars, lit, now)
      drawFaces(faces, now)
      drawGlows(glows, now)
      drawSparks(now)
      window.requestAnimationFrame(frame)
    }
    // With the number in the orb (score-orb.ts), which waits for this too.
    onceDrawn(frame)
  }

  const clear = (): void => {
    playing = null
    voice = null
    takeAllDown()
  }
  return {
    play(key, show) {
      if (key === playing) {
        follow()
        return
      }
      clear()
      playing = key
      start(show)
    },
    clear() {
      if (playing !== null) clear()
    },
  }
}

/** For someone who asked for less movement: one portrait beside the voice,
 * which fades in and stays (brand.css). */
function stand(
  host: HTMLElement,
  face: PlannedFace | undefined,
  tall: number,
): void {
  if (face === undefined) return
  const { picture } = hang(host, face, tall)
  picture.className += ' is-still'
  picture.style.opacity = String(face.spot.light * 0.5)
}

/** Lights the stars the song has come to by now. */
function drawCorona(
  sky: Sky,
  stars: readonly CoronaStar[],
  lit: number,
  now: number,
): number {
  const round = ease(0, 1, now / COUNT_SEC)
  let next = lit
  while (next < stars.length && stars[next].at <= round) next += 1
  if (next > lit) paintStars(sky, stars, lit, next)
  return next
}

/** The light at the tip of the line, while it is being drawn. */
function drawPen(
  sky: Sky,
  orb: OrbPlace,
  stars: readonly CoronaStar[],
  now: number,
): void {
  const goes = 1 - ease(COUNT_SEC - 0.05, COUNT_SEC + 0.2, now)
  if (goes === 0) return
  const round = ease(0, 1, now / COUNT_SEC)
  let tip: CoronaStar | null = null
  for (const star of stars) if (star.at <= round) tip = star
  if (tip === null) return
  paintLight(
    sky,
    {
      x: orb.x + tip.x * orb.width,
      y: orb.y + tip.y * orb.width,
      radius: 0.13 * orb.width,
    },
    tip.light.color,
    goes,
  )
}

function drawGlows(glows: readonly Glow[], now: number): void {
  for (const { layer, from, lasts, shine } of glows) {
    const age = now - from
    const isOn = age >= 0 && age <= lasts
    layer.style.display = isOn ? 'block' : 'none'
    if (isOn) layer.style.opacity = shine(age).toFixed(3)
  }
}

function drawFaces(faces: readonly Face[], now: number): void {
  for (const face of faces) {
    const age = now - face.from
    const glow = face.ready ? faceGlow(face, age) : 0
    face.picture.style.opacity = glow.toFixed(3)
    if (glow > 0)
      face.picture.style.transform = `scale(${(1.04 - 0.05 * ease(0, face.lasts, age)).toFixed(4)})`
  }
}
