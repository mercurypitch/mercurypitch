// ============================================================
// Party sky sparks — the canvas that everything burns on
// ============================================================
//
// One for the whole sky, drawn anew in every frame. Behind words the sparks
// dim, and a TV that can't keep up gets fewer of them.

import type { Sky } from './fireworks'
import { BRUSH, ease, FINE_BRUSH } from './fireworks'
import type { Layer, Place, Stencil } from './sky-layers'
import { addCanvas, createStencil, takeDown, times } from './sky-layers'

/** The widest the canvas gets: sparks are soft, and a TV has to clear and fill
 * it for every frame. */
const SKY_WIDTH = 1280
/** A frame longer than this is a slow one. When some in a row took so long
 * together, the sparks get fewer and their canvas coarser, twice or three times
 * if need be. One frame that hangs is none of that: a TV does it now and then.
 */
const SLOW_FRAME_SEC = 0.026
const SLOW_SEC = 0.15
const LEAST_DETAIL = 0.4

/** On a phone fewer sparks do, and they are as thick as on a sky this many of
 * its pixels high. */
const PHONE_DETAIL = 0.6
const PHONE_GRAIN = 520

/** How much of the light behind words goes, and how far round them. */
const HUSH = 0.82
const HUSH_REACH = 0.075
/** Pixels of their canvas to one of the small picture that dims them. */
const HUSH_GRAIN = 6

/** True when `word` is laid out and not inside a hidden container. */
export function isQuietVisible(word: HTMLElement): boolean {
  if (word.offsetWidth <= 0) return false
  let el: HTMLElement | null = word
  while (el !== null) {
    if (el.classList.contains('is-hidden')) return false
    el = el.parentElement
  }
  return true
}

/** Where sparks have to dim, on the page. */
interface Hush {
  words: Stencil
  place: Place
}

interface TrackedHush {
  word: HTMLElement
  sizeKey: string
  hush: Hush | null
}

/** What lies over the sparks behind some words: solid there, and nothing a
 * little way off. */
function hushOver(word: HTMLElement, box: ClientRect, ratio: number): Hush {
  // The words themselves: their box may be as wide as the page.
  const words = document.createRange()
  words.selectNodeContents(word)
  const place = words.getBoundingClientRect()
  const grain = HUSH_GRAIN / ratio
  const reach = (box.height * HUSH_REACH) / grain
  const width = place.width / grain
  const height = place.height / grain
  const small = document.createElement('canvas')
  small.width = Math.ceil(width + 2 * reach)
  small.height = Math.ceil(height + 2 * reach)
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
  }
  return {
    words: createStencil(small),
    place: {
      x: place.left - box.left + (small.width / 2 - reach) * grain,
      y: place.top - box.top + (small.height / 2 - reach) * grain,
      width: small.width * grain,
      height: small.height * grain,
    },
  }
}

export interface Sparks {
  isPhone: boolean
  /** Words that they may not get in the way of. */
  quiet: readonly HTMLElement[]
  paint(sky: Sky, now: number): void
  /** Takes away what is to stay clear of them, on a canvas `tall` high. */
  cut(ctx: CanvasRenderingContext2D, tall: number, now: number): void
}

export function createSparks(
  host: HTMLElement,
  box: ClientRect,
  { isPhone, quiet, paint, cut }: Sparks,
): Layer {
  const ratio = Math.min(
    window.devicePixelRatio || 1,
    SKY_WIDTH / Math.max(1, box.width),
  )
  const [width, height] = [box.width * ratio, box.height * ratio]
  const canvas = addCanvas(host, 'sky-sparks', width, height)
  const ctx = canvas.getContext('2d')
  const end = (): void => takeDown([canvas])
  if (ctx === null) return { draw: () => undefined, end }
  const sky: Sky = {
    ctx,
    scale: canvas.height,
    detail: isPhone ? PHONE_DETAIL : 1,
    grain: isPhone ? PHONE_GRAIN / box.height : 1,
    brush: isPhone ? FINE_BRUSH : BRUSH,
  }
  const tracked: TrackedHush[] = quiet.map((word) => ({
    word,
    sizeKey: '',
    hush: null,
  }))

  const syncHushes = (): void => {
    for (const entry of tracked) {
      const visible = isQuietVisible(entry.word)
      const sizeKey = visible
        ? `${entry.word.offsetWidth}x${entry.word.offsetHeight}`
        : ''
      if (sizeKey === entry.sizeKey) continue
      entry.sizeKey = sizeKey
      if (entry.hush !== null) {
        entry.hush.words.end()
        entry.hush = null
      }
      if (visible) entry.hush = hushOver(entry.word, box, ratio)
    }
  }
  syncHushes()

  let last = 0
  /** How long each of the slow frames took, up to this one. */
  let slow: number[] = []
  /** Fewer sparks after some slow frames. */
  const keepUp = (now: number): void => {
    const took = last > 0 ? now - last : 0
    last = now
    slow = took > SLOW_FRAME_SEC ? [...slow, took] : []
    const lost = slow.reduce((sum, one) => sum + one, 0)
    if (slow.length < 2 || lost < SLOW_SEC || sky.detail <= LEAST_DETAIL) return
    slow = []
    sky.detail *= 0.7
    canvas.width = Math.round(canvas.width * 0.8)
    canvas.height = Math.round(canvas.height * 0.8)
    sky.scale = canvas.height
  }

  return {
    draw(now) {
      keepUp(now)
      syncHushes()
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.globalCompositeOperation = 'lighter'
      paint(sky, now)
      ctx.globalCompositeOperation = 'destination-out'
      cut(ctx, canvas.height, now)
      const share = canvas.width / box.width
      for (const { hush } of tracked) {
        if (hush !== null) hush.words.cut(ctx, times(hush.place, share))
      }
    },
    end() {
      for (const entry of tracked) {
        entry.hush?.words.end()
        entry.hush = null
      }
      end()
    },
  }
}
