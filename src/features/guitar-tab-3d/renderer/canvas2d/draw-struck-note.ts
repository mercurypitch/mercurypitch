// ============================================================
// A struck note: what rings stays on the line until it ends
// ============================================================
//
// For a host that says what became of each stroke (TabScene.strokeOf). A held
// note keeps its box and its number, so the hand knows what to hold. What
// landed is filled and carries a tick, what was missed is an empty outline:
// never the colour alone, and the same as in the phone's Piano room.

import type { TabStroke } from '../struck-notes'
import { STRUCK_FADE_BEATS } from '../struck-notes'
import { labelInk, withAlpha } from './color'
import { roundRect } from './round-rect'

interface Point {
  readonly x: number
  readonly y: number
}

export interface StruckBox {
  readonly head: Point
  /** Where on the way its end is. */
  readonly tail: Point
  readonly width: number
  readonly endsInBeats: number
  readonly label: string
  readonly color: string
  readonly mark: TabStroke | undefined
}

export const struckHeight = (width: number): number => width * 0.66

/** Narrower than this a box has no room for a tick beside its number. */
const TICK_FROM_PX = 26
const LIGHT = '#f3f5f8'
/** Under an empty box, so the line does not run through its number. */
const GROUND = 'rgba(13,17,23,0.86)'

function drawTick(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
): void {
  ctx.beginPath()
  ctx.moveTo(x - size / 2, y)
  ctx.lineTo(x - size / 8, y + size / 3)
  ctx.lineTo(x + size / 2, y - size / 3)
  ctx.lineWidth = 2
  ctx.stroke()
}

export function drawStruckNote(
  ctx: CanvasRenderingContext2D,
  box: StruckBox,
): void {
  const { head, tail, width, endsInBeats, color, mark } = box
  const height = struckHeight(width)
  const missed = mark === 'missed'
  ctx.save()
  ctx.globalAlpha = Math.min(1, 1 + endsInBeats / STRUCK_FADE_BEATS)
  if (endsInBeats > 0) {
    ctx.beginPath()
    ctx.moveTo(head.x, head.y)
    ctx.lineTo(tail.x, tail.y)
    ctx.strokeStyle = withAlpha(color, missed ? 0.16 : 0.34)
    ctx.lineWidth = Math.max(2, width * 0.18)
    ctx.lineCap = 'round'
    ctx.stroke()
  }
  roundRect(
    ctx,
    head.x - width / 2,
    head.y - height / 2,
    width,
    height,
    Math.min(5, height / 3),
  )
  ctx.fillStyle = missed ? GROUND : color
  ctx.fill()
  if (missed) {
    ctx.strokeStyle = withAlpha(color, 0.7)
    ctx.lineWidth = 1.25
    ctx.stroke()
  }
  const ink = missed ? withAlpha(LIGHT, 0.7) : labelInk(color)
  const ticked = mark === 'landed' && width >= TICK_FROM_PX
  ctx.font = `600 ${Math.max(8, Math.min(16, width * 0.5))}px ui-sans-serif, system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = ink
  ctx.fillText(box.label, head.x - (ticked ? width * 0.16 : 0), head.y)
  if (ticked) {
    ctx.strokeStyle = ink
    drawTick(ctx, head.x + width * 0.27, head.y, Math.min(10, width * 0.26))
  }
  ctx.restore()
}
