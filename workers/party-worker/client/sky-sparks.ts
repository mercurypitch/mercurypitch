// ============================================================
// Party sky sparks — the canvas that everything burns on
// ============================================================
//
// One for the whole sky, drawn anew in every frame. Behind words the sparks
// dim, and a TV that can't keep up gets fewer of them.

import type { Sky } from './fireworks'
import { BRUSH, ease, FINE_BRUSH } from './fireworks'
import type { Layer } from './sky-layers'
import { addCanvas, takeDown } from './sky-layers'

/** The widest the canvas gets: sparks are soft, and a TV has to clear and fill
 * it for every frame. */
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

/** How much of the light behind words goes, and how far round them. */
const HUSH = 0.82
const HUSH_REACH = 0.075
/** Pixels of a mask to one of the small picture it is stretched from. */
const HUSH_GRAIN = 6

/** Where sparks have to dim, in pixels of their canvas. */
interface Hush {
  mask: HTMLCanvasElement
  left: number
  top: number
}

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
  const width = box.width * ratio
  const canvas = addCanvas(host, 'sky-sparks', width, box.height * ratio)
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
  const hushes = quiet
    .filter((word) => word.offsetWidth > 0)
    .map((word) => hushOver(word, box, ratio))

  let last = 0
  let slow = 0
  /** Fewer sparks after some slow frames. */
  const keepUp = (now: number): void => {
    slow = last > 0 && now - last > SLOW_FRAME_SEC ? slow + 1 : 0
    last = now
    if (slow < SLOW_FRAMES || sky.detail <= LEAST_DETAIL) return
    slow = 0
    sky.detail *= 0.7
    canvas.width = Math.round(canvas.width * 0.8)
    canvas.height = Math.round(canvas.height * 0.8)
    sky.scale = canvas.height
  }

  return {
    draw(now) {
      keepUp(now)
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.globalCompositeOperation = 'lighter'
      paint(sky, now)
      ctx.globalCompositeOperation = 'destination-out'
      cut(ctx, canvas.height, now)
      const share = canvas.width / width
      for (const { mask, left, top } of hushes)
        ctx.drawImage(
          mask,
          left * share,
          top * share,
          mask.width * share,
          mask.height * share,
        )
    },
    end,
  }
}
