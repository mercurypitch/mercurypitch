// ============================================================
// TV stage sprites — the glass, painted once per screen size
// ============================================================
//
// The phone draws the stage for the TV every frame, beside the room it is
// also running, so the stage paints its expensive pieces (the lane's glass
// panel, the notes' yellow glass, the singer's glowing dot, the now marker,
// the paused screen's bar) once, on canvases of their own, and stamps them
// with drawImage from then on. A blur is a shadow drawn while a sprite is
// painted, never in a frame: the canvas's shadowBlur is the costliest thing
// it can be asked for, and a frame would ask it of every note.
//
// A sprite is asked for by a key that carries its size, and painted the
// first time it is asked for. Another scale forgets them all, so a TV that
// comes back at another resolution gets sprites at its own pixels. At the same
// scale, those of the last two sizes are kept: beside a party's queue the stage
// is a little lower while the original singer's slider is open, and painting
// them all anew, as it opens and as it closes, held a TV's picture up for long.
// The canvases come from a factory, so a test can paint on a recording context.
//
// Tests: src/lib/tv-stage/sprites.test.ts.

import type { StillBox, Stills } from './stills'
import { createStills } from './stills'

/** A painted sprite: what drawImage takes, and its size in pixels. */
export interface Sprite {
  readonly image: CanvasImageSource
  readonly width: number
  readonly height: number
}

/**
 * A canvas to paint a sprite on, and its picture once painted: what
 * drawImage stamps from then on.
 */
export interface SpriteCanvas {
  readonly ctx: CanvasRenderingContext2D
  readonly done: () => CanvasImageSource
}

/**
 * A canvas `width` by `height` for the sprite `key` names, with no alpha
 * channel where it is `opaque`, or null where none can be made. The key is
 * for a test, to tell its sprites apart.
 */
export type SpriteCanvasFactory = (
  width: number,
  height: number,
  key: string,
  opaque: boolean,
) => SpriteCanvas | null

/** The sprites of one screen, painted once each. */
export interface SpriteCache {
  /**
   * The sprite `key` names, `width` by `height` pixels, painted by `paint`
   * the first time it is asked for on this screen. Null where no canvas can
   * be made: the stage then draws without it.
   */
  get: (
    key: string,
    size: {
      readonly width: number
      readonly height: number
      /** Every pixel painted solid: it is stamped as a copy. */
      readonly opaque?: boolean
    },
    paint: (ctx: CanvasRenderingContext2D) => void,
  ) => Sprite | null
  /** The pictures of what stands still on this screen (stills.ts). */
  readonly stills: Stills
  /**
   * A new frame on a screen this size, with `unit` pixels to a unit. Another
   * unit forgets every sprite.
   */
  screen: (width: number, height: number, unit: number) => void
}

/**
 * A sprite's canvas as the stage page makes it: a canvas of the page's own
 * document, without an alpha channel for an opaque sprite, which the
 * browser can then stamp as a plain copy rather than blend.
 */
function spriteCanvas(
  width: number,
  height: number,
  _key: string,
  opaque: boolean,
): SpriteCanvas | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { alpha: !opaque })
  return ctx === null ? null : { ctx, done: () => canvas }
}

/** What has been painted for one size of the stage. */
interface PaintedScreen {
  readonly width: number
  readonly height: number
  readonly painted: Map<string, Sprite | null>
}

const blankScreen = (width = 0, height = 0): PaintedScreen => ({
  width,
  height,
  painted: new Map(),
})

export function createSpriteCache(
  factory: SpriteCanvasFactory = spriteCanvas,
): SpriteCache {
  const stills = createStills(factory)
  let scale = 0
  let now = blankScreen()
  let before = blankScreen()

  /** The sprite as painted for this size or the one before. */
  function paintedFor(key: string): Sprite | null | undefined {
    const here = now.painted.get(key)
    if (here !== undefined) return here
    const there = before.painted.get(key)
    if (there !== undefined) now.painted.set(key, there)
    return there
  }

  return {
    get: (key, size, paint) => {
      const kept = paintedFor(key)
      if (kept !== undefined) return kept
      const width = Math.max(1, Math.ceil(size.width))
      const height = Math.max(1, Math.ceil(size.height))
      const made = factory(width, height, key, size.opaque === true)
      if (made === null) {
        now.painted.set(key, null)
        return null
      }
      paint(made.ctx)
      const sprite = { image: made.done(), width, height }
      now.painted.set(key, sprite)
      return sprite
    },
    stills,
    screen: (width, height, unit) => {
      stills.frame()
      if (unit !== scale) {
        scale = unit
        now = blankScreen(width, height)
        before = blankScreen()
        stills.forget()
        return
      }
      if (width === now.width && height === now.height) return
      const isBack = width === before.width && height === before.height
      const next = isBack ? before : blankScreen(width, height)
      before = now
      now = next
    },
  }
}

/** A rounded rectangle's path, with arcs: no roundRect on older WebKit. */
export function roundedPath(
  ctx: CanvasRenderingContext2D,
  box: {
    readonly x: number
    readonly y: number
    readonly w: number
    readonly h: number
  },
  radius: number,
): void {
  const r = Math.max(0, Math.min(radius, box.w / 2, box.h / 2))
  const { x, y, w, h } = box
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0)
  ctx.lineTo(x + w, y + h - r)
  ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2)
  ctx.lineTo(x + r, y + h)
  ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI)
  ctx.lineTo(x, y + r)
  ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5)
  ctx.closePath()
}

/** A vertical gradient across `y0`..`y1` through these stops. */
export function verticalGradient(
  ctx: CanvasRenderingContext2D,
  y0: number,
  y1: number,
  stops: readonly (readonly [number, string])[],
): CanvasGradient {
  const gradient = ctx.createLinearGradient(0, y0, 0, y1)
  for (const [at, color] of stops) gradient.addColorStop(at, color)
  return gradient
}

/** A horizontal gradient across `x0`..`x1` through these stops. */
export function horizontalGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  stops: readonly (readonly [number, string])[],
): CanvasGradient {
  const gradient = ctx.createLinearGradient(x0, 0, x1, 0)
  for (const [at, color] of stops) gradient.addColorStop(at, color)
  return gradient
}

/**
 * A capsule painted short, to be stretched to any length in three slices
 * (`stampCapsule`): its two rounded ends as they are, and its middle, which
 * is the same all along.
 */
export interface CapsuleSprite {
  readonly sprite: Sprite
  /** The capsule's height in pixels; its ends are half that wide. */
  readonly height: number
  /** The glow's room on every side of the capsule, in pixels. */
  readonly pad: number
}

/** Where a capsule goes, in whole pixels: one shorter than it is tall is a bead. */
function capsuleEnds(
  height: number,
  at: { readonly x0: number; readonly x1: number },
): readonly [left: number, right: number] {
  const left = Math.round(at.x0)
  const right = Math.round(at.x1)
  if (right - left >= height) return [left, right]
  const bead = Math.round((at.x0 + at.x1) / 2 - height / 2)
  return [bead, bead + height]
}

/**
 * A capsule (a note, a progress bar's fill) from `x0` to `x1`, centred on
 * `y`: its two rounded ends as painted, and its middle stretched between
 * them. One shorter than its height is a round bead.
 */
export function stampCapsule(
  ctx: CanvasRenderingContext2D,
  capsule: CapsuleSprite,
  at: { readonly x0: number; readonly x1: number; readonly y: number },
): void {
  const { sprite, height, pad } = capsule
  const cap = height / 2
  const [left, right] = capsuleEnds(height, at)
  const top = Math.round(at.y - cap - pad)
  const middle = sprite.width - pad * 2 - height
  const end = pad + cap
  ctx.drawImage(
    sprite.image,
    0,
    0,
    end,
    sprite.height,
    left - pad,
    top,
    end,
    sprite.height,
  )
  if (right - left > height) {
    ctx.drawImage(
      sprite.image,
      end + 1,
      0,
      Math.max(1, middle - 2),
      sprite.height,
      left + cap,
      top,
      right - left - height,
      sprite.height,
    )
  }
  ctx.drawImage(
    sprite.image,
    end + middle,
    0,
    end,
    sprite.height,
    right - cap,
    top,
    end,
    sprite.height,
  )
}

/** Stamps what lies inside `cut` of a sprite whose corner is at `x`, `y`. */
export function stampInside(
  ctx: CanvasRenderingContext2D,
  sprite: Sprite,
  at: { readonly x: number; readonly y: number },
  cut: StillBox,
): void {
  const { width, height } = sprite
  stampPart(ctx, sprite.image, { x: 0, y: 0, w: width, h: height }, at, cut)
}

/** Stamps the `from` part of an image at `at`, as far as it lies inside `cut`. */
function stampPart(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  from: StillBox,
  at: { readonly x: number; readonly y: number },
  cut: StillBox,
): void {
  const x = Math.max(at.x, cut.x)
  const y = Math.max(at.y, cut.y)
  const w = Math.min(at.x + from.w, cut.x + cut.w) - x
  const h = Math.min(at.y + from.h, cut.y + cut.h) - y
  if (w <= 0 || h <= 0) return
  const [sx, sy] = [from.x + x - at.x, from.y + y - at.y]
  ctx.drawImage(image, sx, sy, w, h, x, y, w, h)
}

/**
 * A capsule already stretched, its middle `middle` pixels long: two stamps
 * make any shorter one, its left end with as much of the middle as it takes
 * and its right end, where `stampCapsule` needs three.
 */
export interface LongCapsuleSprite extends CapsuleSprite {
  readonly middle: number
}

/**
 * The capsule stretched to the longest a screen can show, once, by
 * `stampCapsule` itself.
 */
export function longCapsule(
  sprites: SpriteCache,
  key: string,
  capsule: CapsuleSprite,
  middle: number,
): LongCapsuleSprite | null {
  const { height, pad } = capsule
  const length = height + Math.ceil(middle)
  const size = { width: pad * 2 + length, height: capsule.sprite.height }
  const sprite = sprites.get(`${key}:${String(size.width)}`, size, (ctx) => {
    const at = { x0: pad, x1: pad + length, y: pad + height / 2 }
    stampCapsule(ctx, capsule, at)
  })
  if (sprite === null) return null
  return { sprite, height, pad, middle: Math.ceil(middle) }
}

/** The capsule as `stampCapsule` has it, as far as it lies inside `cut`. */
export function stampLongCapsule(
  ctx: CanvasRenderingContext2D,
  capsule: LongCapsuleSprite,
  at: { readonly x0: number; readonly x1: number; readonly y: number },
  cut: StillBox,
): void {
  const { sprite, height, pad, middle } = capsule
  const end = pad + height / 2
  const [left, right] = capsuleEnds(height, at)
  const y = Math.round(at.y - end)
  const split = right - height / 2
  // One that started long before the screen's edge: its middle is the same
  // all along, so the cut part needs no sprite.
  const from = Math.max(left - pad, Math.min(split, cut.x) - end)
  const body = { x: 0, y: 0, w: split - from, h: sprite.height }
  stampPart(ctx, sprite.image, body, { x: from, y }, cut)
  const tip = { x: end + middle, y: 0, w: end, h: sprite.height }
  stampPart(ctx, sprite.image, tip, { x: split, y }, cut)
}
