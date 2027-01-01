// ============================================================
// TV stage stills — what stands still is painted once, then stamped
// ============================================================
//
// Text costs a frame three times what an image does, and most of the stage's
// text stands still for seconds: the title, the singer's name, the next line.
// So a thing that looks as it did a frame ago is painted once more, on a
// canvas of its own, and from then on the frame stamps that picture. The same
// code draws both, moved by whole pixels, so nobody can tell them apart.
//
// A thing that changes with every frame never stands still, and is drawn as
// it always was. Only one picture is painted in a frame: where a new line
// brings three, they are painted in three frames, and none comes late for it.
//
// Each slot keeps its canvas, and paints its next picture on it.
//
// Tests: src/lib/tv-stage/stills.test.ts.

import { isSame } from './remembered'
import type { SpriteCanvas, SpriteCanvasFactory } from './sprites'

/** Whole pixels of the stage, with room for all that is drawn there. */
export interface StillBox {
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
}

/** A finished picture, and the box of the stage it shows. */
export interface Still {
  readonly image: CanvasImageSource
  readonly box: StillBox
}

/** One thing on the stage. */
export interface StillThing {
  /** Which thing it is: each has one canvas. */
  readonly slot: string
  /** All that how it looks depends on. */
  readonly of: readonly unknown[]
  /** Asked only when the picture is painted: it may measure. */
  readonly box: () => StillBox
  /** Draws it in the stage's own coordinates, and sets all that needs. */
  readonly draw: (ctx: CanvasRenderingContext2D) => void
}

export interface Stills {
  /** A new frame: one more picture may be painted. */
  frame: () => void
  /** Another screen: none of the pictures fits it. */
  forget: () => void
  /** The thing's picture, or null for now: then it is drawn as it is. */
  of: (thing: StillThing) => Still | null
  /** Draws the thing, from its picture where there is one. */
  draw: (ctx: CanvasRenderingContext2D, thing: StillThing) => void
}

interface Slot {
  of: readonly unknown[]
  canvas: SpriteCanvas | null
  width: number
  height: number
  still: Still | null
  /** No canvas can be made here. */
  isRefused: boolean
}

/** The smallest box of whole pixels round this one. */
export function wholeBox(x: number, y: number, w: number, h: number): StillBox {
  const left = Math.floor(x)
  const top = Math.floor(y)
  return {
    x: left,
    y: top,
    w: Math.max(1, Math.ceil(x + w) - left),
    h: Math.max(1, Math.ceil(y + h) - top),
  }
}

/** A canvas with room for the picture, empty: the slot's own where it does. */
function canvasFor(
  slot: Slot,
  name: string,
  box: StillBox,
  factory: SpriteCanvasFactory,
): SpriteCanvas | null {
  const { canvas } = slot
  if (canvas !== null && slot.width >= box.w && slot.height >= box.h) {
    canvas.ctx.clearRect(0, 0, slot.width, slot.height)
    return canvas
  }
  slot.width = Math.max(slot.width, box.w)
  slot.height = Math.max(slot.height, box.h)
  slot.canvas = factory(slot.width, slot.height, `still:${name}`, false)
  return slot.canvas
}

export function createStills(factory: SpriteCanvasFactory): Stills {
  const slots = new Map<string, Slot>()
  let isFree = true

  function paint(slot: Slot, thing: StillThing): Still | null {
    const box = thing.box()
    const canvas = canvasFor(slot, thing.slot, box, factory)
    if (canvas === null) {
      slot.isRefused = true
      return null
    }
    canvas.ctx.save()
    canvas.ctx.translate(-box.x, -box.y)
    thing.draw(canvas.ctx)
    canvas.ctx.restore()
    return { image: canvas.done(), box }
  }

  function of(thing: StillThing): Still | null {
    const slot = slots.get(thing.slot)
    if (slot === undefined) {
      slots.set(thing.slot, {
        of: thing.of,
        canvas: null,
        width: 0,
        height: 0,
        still: null,
        isRefused: false,
      })
      return null
    }
    if (!isSame(slot.of, thing.of)) {
      slot.of = thing.of
      slot.still = null
      return null
    }
    if (slot.still === null && isFree && !slot.isRefused) {
      isFree = false
      slot.still = paint(slot, thing)
    }
    return slot.still
  }

  return {
    frame: () => {
      isFree = true
    },
    forget: () => slots.clear(),
    of,
    draw: (ctx, thing) => {
      const still = of(thing)
      if (still === null) thing.draw(ctx)
      else stampStill(ctx, still, still.box)
    },
  }
}

/**
 * Stamps the part of a picture that shows `part` of the stage; with `down`,
 * what the picture has that many pixels further down.
 */
export function stampStill(
  ctx: CanvasRenderingContext2D,
  { image, box }: Still,
  part: StillBox,
  down = 0,
): void {
  const { x, y, w, h } = part
  ctx.drawImage(image, x - box.x, y - box.y + down, w, h, x, y, w, h)
}

/** A line of text, and how it is written. */
export interface StillText {
  readonly slot: string
  readonly text: string
  /** A canvas font, and the size it asks for. */
  readonly font: string
  readonly px: number
  readonly color: string
  readonly align: 'left' | 'center' | 'right'
  readonly x: number
  /** The line's middle, or its foot. */
  readonly y: number
  readonly from?: 'middle' | 'bottom'
}

function write(ctx: CanvasRenderingContext2D, line: StillText): void {
  ctx.font = line.font
  ctx.textAlign = line.align
  ctx.textBaseline = line.from ?? 'middle'
  ctx.fillStyle = line.color
  ctx.fillText(line.text, line.x, line.y)
}

/** How much of a line's width lies left of its `x`. */
const LEFT_OF = { left: 0, center: 0.5, right: 1 } as const

/** Room for the line, with its accents, its tails and what leans out. */
function boxOf(ctx: CanvasRenderingContext2D, line: StillText): StillBox {
  ctx.font = line.font
  const width = ctx.measureText(line.text).width
  const { px, x } = line
  const left = x - width * LEFT_OF[line.align]
  const middle = line.from === 'bottom' ? line.y - px / 2 : line.y
  return wholeBox(left - px / 2, middle - px, width + px, px * 2)
}

/** Writes a line of text, from its picture once it stands still. */
export function drawStillText(
  ctx: CanvasRenderingContext2D,
  stills: Stills,
  line: StillText,
): void {
  if (line.text.trim() === '') return
  stills.draw(ctx, {
    slot: line.slot,
    of: [line.text, line.font, line.color, line.align, line.x, line.y],
    box: () => boxOf(ctx, line),
    draw: (to) => write(to, line),
  })
}
