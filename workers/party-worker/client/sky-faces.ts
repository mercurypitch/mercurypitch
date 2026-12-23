// ============================================================
// Party sky faces — portraits that come out of the dark
// ============================================================
//
// The app's voiceprint portraits, made ready for the party's sky
// (scripts/melt-faces.mjs). Each comes with a light and sinks back as it goes
// out. Over the first ones the singer's own voice draws its arc of stars, as
// on the app's voiceprint card. Whatever burns, burns behind the people: every
// portrait has a matte, a small picture of where its person is.
//
// A portrait is a layer of its own, and so is its arc: a TV only fades and
// stretches those, which its graphics chip does for nothing.

import type { Sky } from './fireworks'
import { BRUSH, ease } from './fireworks'
import type { PlannedFace, Spot } from './score-show'
import type { Layer } from './sky-layers'
import { addCanvas, putAt, takeDown } from './sky-layers'
import type { CoronaStar } from './voice-corona'
import { ARC, paintArc, paintUntil } from './voice-corona'

/** A portrait's own shape, and from the top the line that the hair begins at
 * in all of them. */
const FACE_SHAPE = 580 / 720
const FACE_HAIR = 0.24
/** And the middle of its arc: the head's. */
const ARC_MIDDLE = 0.46

/** Where a portrait stands in the sky, by its middle, `zoom` times as large. */
export function faceBox(
  { x, hair, size }: Spot,
  zoom = 1,
): Record<'x' | 'y' | 'width' | 'height', number> {
  const height = size * zoom
  const y = hair + (0.5 - FACE_HAIR) * size
  return { x, y, width: height * FACE_SHAPE, height }
}

/** How bright one is once the flash is over, and in a light of its own. */
const AFTERGLOW = 0.42
const FLASH = 0.44
const SOFT = 0.46

/** Less light than this, and what burns behind a portrait comes through as it
 * goes. When one comes there is nothing to be seen through it from the first
 * moment on: hair half in front of the shell that lights it would be ragged. */
const SOLID = 0.08

interface Pictures {
  /** The portrait itself. */
  picture: HTMLImageElement
  /** Solid where its person is, and nothing round it. */
  matte: HTMLImageElement
  isReady(): boolean
}

/** Heights of the sky as pixels. */
const inPixels = (
  { x, y, width, height }: ReturnType<typeof faceBox>,
  tall: number,
): ReturnType<typeof faceBox> => ({
  x: x * tall,
  y: y * tall,
  width: width * tall,
  height: height * tall,
})

/** Puts a portrait where it will come out. One that isn't here in time is
 * left out. */
function hang(
  host: HTMLElement,
  { name, spot }: Pick<PlannedFace, 'name' | 'spot'>,
  tall: number,
  whenReady: () => void = () => undefined,
): Pictures {
  const picture = document.createElement('img')
  const matte = document.createElement('img')
  let missing = 2
  picture.onload = matte.onload = () => {
    missing -= 1
    if (missing === 0) whenReady()
  }
  picture.className = 'sky-face'
  picture.alt = ''
  putAt(picture, inPixels(faceBox(spot), tall))
  picture.src = `/party/build/faces/${name}.webp`
  matte.src = `/party/build/faces/${name}-matte.webp`
  host.appendChild(picture)
  return { picture, matte, isReady: () => missing === 0 }
}

/** How long a portrait takes to sink back. One that shells light up again and
 * again would else grow dark halfway through the show. */
const SINKS_SEC = 2

/** What is left of a portrait's light, from 1 to 0. */
function leftOf({ lasts, stays }: PlannedFace, age: number): number {
  const sinks = Math.max(lasts * 0.5, lasts - SINKS_SEC)
  return stays ? 1 : 1 - ease(sinks, lasts, age)
}

/** What a shell throws on a portrait, `age` seconds after it opened. */
const flashOf = (age: number): number =>
  age <= 0 ? 0 : FLASH * ease(0, 0.2, age) * Math.exp(-age * 1.6)

/** How bright a portrait is, `age` seconds after its light came on. */
function glowOf(face: PlannedFace, age: number): number {
  if (age < 0) return 0
  const comes = face.soft
    ? SOFT * ease(0, 0.9, age)
    : AFTERGLOW * ease(0, 0.2, age) + flashOf(age)
  const lit = face.again.reduce(
    (light, at) => light + flashOf(face.from + age - at),
    comes,
  )
  return face.spot.light * lit * leftOf(face, age)
}

/** How solid its person is to what burns behind it. */
const solidOf = (face: PlannedFace, age: number): number =>
  age < 0 ? 0 : Math.min(1, (AFTERGLOW * leftOf(face, age)) / SOLID)

/** It comes a little nearer at first than it stays. */
export const NEAREST = 1.04
const zoomOf = ({ lasts }: PlannedFace, age: number): number =>
  NEAREST - 0.05 * ease(0, lasts, age)

// ── The voice over a portrait ────────────────────────────────

/** How long before its portrait an arc begins to show, and for how long it
 * grows: the voice calls the face up. */
const ARC_LEADS = 0.4
const ARC_GROWS = 0.75
/** It is dimmer than the ring round the orb. */
const ARC_LIGHT = 0.85
/** Room for the glow of its outermost stars. */
const ARC_REACH = ARC.highest + 0.03

interface Arc {
  layer: HTMLCanvasElement
  draw(now: number): void
  /** All of it at once. */
  stand(): void
}

function hangArc(
  host: HTMLElement,
  face: PlannedFace,
  { pictures, stars }: { pictures: Pictures; stars: readonly CoronaStar[] },
  { tall, wide }: { tall: number; wide: number },
): Arc | null {
  const { spot } = face
  const height = spot.size * tall
  const side = 2 * ARC_REACH * height
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  const layer = addCanvas(host, 'sky-face', side * ratio, side * ratio)
  putAt(layer, {
    x: spot.x * tall,
    y: (spot.hair + (ARC_MIDDLE - FACE_HAIR) * spot.size) * tall,
    width: side,
    height: side,
  })
  // It gets nearer with its portrait, about the same point.
  const below = (0.5 - ARC_MIDDLE) * height
  layer.style.transformOrigin = `50% ${side / 2 + below}px`
  const shown = layer.getContext('2d')
  // Drawn star by star while the voice goes round the orb, and unseen until
  // then.
  const whole = document.createElement('canvas')
  whole.width = layer.width
  whole.height = layer.height
  const ctx = whole.getContext('2d')
  if (shown === null || ctx === null) return null
  const middle = whole.width / 2
  ctx.translate(middle, middle)
  ctx.globalCompositeOperation = 'lighter'
  const scale = height * ratio
  const sky: Sky = { ctx, scale, detail: 1, grain: 1, brush: BRUSH }
  let lit = 0
  let grown = 0

  /** The lines pass behind the person. */
  const cut = (): void => {
    ctx.globalCompositeOperation = 'destination-out'
    const width = scale * FACE_SHAPE
    const top = (0.5 - ARC_MIDDLE) * scale - scale / 2
    ctx.drawImage(pictures.matte, -width / 2, top, width, scale)
  }
  /** Shows a share of the arc, from the end that is closer to the orb. */
  const show = (share: number): void => {
    const [from, to] = [ARC.from - 0.1, ARC.to + 0.1].map((at) => at * Math.PI)
    const open = share * (to - from)
    const isLeft = spot.x < wide / 2
    shown.clearRect(0, 0, layer.width, layer.height)
    shown.save()
    shown.beginPath()
    shown.moveTo(middle, middle)
    shown.arc(
      middle,
      middle,
      layer.width,
      isLeft ? to - open : from,
      isLeft ? to : from + open,
    )
    shown.closePath()
    shown.clip()
    shown.drawImage(whole, 0, 0)
    shown.restore()
  }
  return {
    layer,
    draw(now) {
      const age = now - face.from
      if (lit < stars.length) lit = paintUntil(sky, stars, lit, now, paintArc)
      if (age < -ARC_LEADS || !pictures.isReady()) return
      if (grown === 0) cut()
      if (grown < 1) {
        grown = Math.min(1, (age + ARC_LEADS) / ARC_GROWS)
        show(ease(0, 1, grown))
      }
      layer.style.opacity = (ARC_LIGHT * leftOf(face, age)).toFixed(3)
      layer.style.transform = `scale(${zoomOf(face, Math.max(0, age)).toFixed(4)})`
    },
    stand() {
      paintArc(sky, stars, 0, stars.length)
      cut()
      show(1)
    },
  }
}

// ── All of them ──────────────────────────────────────────────

export interface Faces extends Layer {
  /** Takes the people out of what burns on a canvas `tall` pixels high. */
  cut(ctx: CanvasRenderingContext2D, tall: number, now: number): void
}

/** The portraits of a show. `stars` are the singer's voice, as an arc. */
export function hangFaces(
  host: HTMLElement,
  planned: readonly PlannedFace[],
  stars: readonly CoronaStar[],
  sky: { tall: number; wide: number },
): Faces {
  const faces = planned.map((face) => {
    const pictures = hang(host, face, sky.tall)
    const arc =
      face.voice && stars.length > 0
        ? hangArc(host, face, { pictures, stars }, sky)
        : null
    return { ...face, ...pictures, arc }
  })
  return {
    draw(now) {
      for (const face of faces) {
        const age = now - face.from
        const glow = face.isReady() ? glowOf(face, age) : 0
        face.picture.style.opacity = glow.toFixed(3)
        if (glow > 0)
          face.picture.style.transform = `scale(${zoomOf(face, age).toFixed(4)})`
        if (face.arc !== null) face.arc.draw(now)
      }
    },
    cut(ctx, tall, now) {
      for (const face of faces) {
        const age = now - face.from
        const solid = face.isReady() ? solidOf(face, age) : 0
        if (solid === 0) continue
        const box = inPixels(faceBox(face.spot, zoomOf(face, age)), tall)
        const { x, y, width, height } = box
        ctx.globalAlpha = solid
        ctx.drawImage(face.matte, x - width / 2, y - height / 2, width, height)
      }
      ctx.globalAlpha = 1
    },
    end() {
      for (const { stays, picture, arc } of faces)
        if (!stays) takeDown(arc === null ? [picture] : [picture, arc.layer])
    },
  }
}

/** Portraits that fade in and stand there (brand.css): for someone who asked
 * for less movement, and on a page that has moved. */
export function standFaces(
  host: HTMLElement,
  planned: readonly PlannedFace[],
  stars: readonly CoronaStar[],
  sky: { tall: number; wide: number },
): void {
  for (const face of planned) {
    let arc: Arc | null = null
    const pictures = hang(host, face, sky.tall, () => arc?.stand())
    pictures.picture.className += ' is-still'
    pictures.picture.style.opacity = String(face.spot.light * AFTERGLOW)
    if (!face.voice || stars.length === 0) continue
    arc = hangArc(host, face, { pictures, stars }, sky)
    if (arc === null) continue
    arc.layer.className += ' is-still'
    arc.layer.style.opacity = String(ARC_LIGHT)
  }
}

/** How often a portrait passes by once the fireworks are over. */
const PASSES_MS = 13_000

/** Now and then another portrait, in the same place, that comes and goes by
 * itself (brand.css). Nobody sees a page that is hidden, so there it waits. */
export function passFaces(
  host: HTMLElement,
  spot: Spot,
  names: readonly string[],
  tall: number,
): Layer {
  let passing: HTMLElement | null = null
  let next = 0
  const stopLast = (): void => {
    if (passing !== null) takeDown([passing])
    passing = null
  }
  const timer = window.setInterval(() => {
    stopLast()
    if (document.hidden || names.length === 0) return
    const { picture } = hang(host, { name: names[next], spot }, tall)
    picture.className += ' is-passing'
    picture.style.opacity = String(spot.light * AFTERGLOW)
    passing = picture
    next = (next + 1) % names.length
  }, PASSES_MS)
  return {
    draw: () => undefined,
    end() {
      window.clearInterval(timer)
      stopLast()
    },
  }
}
