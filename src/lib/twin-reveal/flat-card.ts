// ============================================================
// Flat card — the reveal's end picture without a graphics card
// ============================================================
//
// What an old phone, a TV or a browser without WebGL 2 sees: the twin's side
// as it lies at the end, printed once. It is the same print as the live card
// with the light painted in, and CSS gives it the same slight turn, so the
// two are hard to tell apart as long as nothing moves.

import { SHEET_HEIGHT as H, SHEET_WIDTH as W } from './card-keys'
import type { RevealCard, Sheet } from './card-print'
import { blankSheet, printTwinSide, shredSide } from './card-print'
import { lookAt, REVEAL_END } from './reveal-clock'
import type { StageLayout } from './reveal-frame'

/** Paints the twin over a whole sheet. */
export type PaintSheet = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) => void

/** Round the face, for the gilded edge that a turned card shows. */
const MARGIN = 12
const CORNER = 75
/** How much of the floor's reflection is printed, as a part of the height. */
const FLOOR = 0.34
/** The shader sees this much of the painting; the rest is for its depth. */
const PAINTING_SEEN = 0.93

function roundedCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
): void {
  ctx.beginPath()
  ctx.moveTo(x + CORNER, y)
  ctx.arcTo(x + W, y, x + W, y + H, CORNER)
  ctx.arcTo(x + W, y + H, x, y + H, CORNER)
  ctx.arcTo(x, y + H, x, y, CORNER)
  ctx.arcTo(x, y, x + W, y, CORNER)
  ctx.closePath()
}

/** A gilded line round the card, `inset` from its edge: left to bottom. */
function rim(
  ctx: CanvasRenderingContext2D,
  inset: number,
  width: number,
  [left, top, right, bottom]: readonly [string, string, string, string],
): void {
  const across = ctx.createLinearGradient(0, 0, W, 0)
  across.addColorStop(0, left)
  across.addColorStop(0.06, top)
  across.addColorStop(0.94, top)
  across.addColorStop(1, right)
  const low = ctx.createLinearGradient(0, H * 0.9, 0, H)
  low.addColorStop(0, 'rgba(0,0,0,0)')
  low.addColorStop(1, bottom)
  ctx.save()
  ctx.translate(inset, inset)
  ctx.scale((W - 2 * inset) / W, (H - 2 * inset) / H)
  roundedCard(ctx, 0, 0)
  ctx.restore()
  ctx.lineWidth = width
  for (const ink of [across, low]) {
    ctx.strokeStyle = ink
    ctx.stroke()
  }
}

/** The stage's light on the lacquer, and the sunburst from the lamp. */
function paintLight(ctx: CanvasRenderingContext2D): void {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const glow = ctx.createLinearGradient(0, 0, W, 0)
  glow.addColorStop(0, 'rgb(21,20,25)')
  glow.addColorStop(0.45, 'rgb(9,8,11)')
  glow.addColorStop(1, 'rgb(2,2,2)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)
  const x = W * 0.95
  const y = H * 0.03
  const reach = H * 0.45
  const beam = ctx.createRadialGradient(x, y, 30, x, y, reach)
  beam.addColorStop(0, 'rgba(255,214,140,.18)')
  beam.addColorStop(1, 'rgba(255,200,150,0)')
  ctx.fillStyle = beam
  for (let a = 86; a < 190; a += 360 / 84) {
    const from = ((a - 0.7) * Math.PI) / 180
    const to = ((a + 0.7) * Math.PI) / 180
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + reach * Math.cos(from), y + reach * Math.sin(from))
    ctx.lineTo(x + reach * Math.cos(to), y + reach * Math.sin(to))
    ctx.fill()
  }
  ctx.restore()
}

/** The card's face with its edge, MARGIN wider on every side. */
export function printFlatCard(card: RevealCard, paint: PaintSheet): Sheet {
  const side = printTwinSide(card)

  // The gold as the live card shows it at rest.
  const gold = side.gold.ctx
  gold.globalCompositeOperation = 'source-in'
  gold.fillStyle = '#ffdf8e'
  gold.fillRect(0, 0, W, H)

  const out = blankSheet(W + 2 * MARGIN, H + 2 * MARGIN)
  const ctx = out.ctx
  const edge = ctx.createLinearGradient(0, 0, 0, H)
  edge.addColorStop(0, '#ffe3a6')
  edge.addColorStop(0.5, '#a8803f')
  edge.addColorStop(1, '#6d5226')
  roundedCard(ctx, MARGIN + 7, MARGIN - 3)
  ctx.fillStyle = edge
  ctx.fill()

  ctx.save()
  roundedCard(ctx, MARGIN, MARGIN)
  ctx.clip()
  ctx.translate(MARGIN, MARGIN)
  ctx.fillStyle = '#0e0b26'
  ctx.fillRect(0, 0, W, H)
  ctx.save()
  const grow = 1 / PAINTING_SEEN
  ctx.translate((W - W * grow) / 2, (H - H * grow) / 2)
  ctx.scale(grow, grow)
  paint(ctx, W, H)
  ctx.restore()
  // The painting darkens towards the card's edge.
  for (const [x0, y0, x1, y1] of [
    [0, 0, 80, 0],
    [W, 0, W - 80, 0],
    [0, 0, 0, 80],
    [0, H, 0, H - 80],
  ] as const) {
    const shade = ctx.createLinearGradient(x0, y0, x1, y1)
    shade.addColorStop(0, 'rgba(0,0,0,.55)')
    shade.addColorStop(0.12, 'rgba(0,0,0,.55)')
    shade.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, W, H)
  }
  ctx.drawImage(side.ink.canvas, 0, 0)
  paintLight(ctx)
  ctx.drawImage(side.gold.canvas, 0, 0)

  // The bevel, bright where the stage light meets it, and the fine gold line.
  rim(ctx, 5.5, 11, ['#d98739', '#8a6238', '#3c2b1c', '#5a3f27'])
  rim(ctx, 21.6, 6, ['#d9a97f', '#7a6040', '#7a6446', '#6b5535'])
  ctx.restore()

  shredSide(side)
  return out
}

/** The flat card upside down and fading, for a stage with a floor. */
export function printFloor(face: HTMLCanvasElement): Sheet {
  const height = Math.round(H * FLOOR)
  const out = blankSheet(face.width, height)
  const { ctx } = out
  ctx.save()
  ctx.scale(1, -1)
  ctx.drawImage(face, 0, -face.height)
  ctx.restore()
  const fade = ctx.createLinearGradient(0, 0, 0, height)
  // exp(-4.6 d) * .42, as the shader fades it.
  for (let i = 0; i <= 8; i++) {
    const k = i / 8
    const seen = 0.42 * Math.exp(-4.6 * k * FLOOR) * (1 - k * k)
    fade.addColorStop(k, `rgba(0,0,0,${seen.toFixed(3)})`)
  }
  ctx.globalCompositeOperation = 'destination-in'
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, out.canvas.width, height)
  return out
}

/** Lays the flat card where the live one comes to rest, with its turn. */
export function placeFlatCard(
  host: HTMLElement,
  holder: HTMLElement,
  face: HTMLCanvasElement,
  floor: HTMLCanvasElement | null,
  layout: StageLayout,
): void {
  const { x, y, height } = layout.rest
  const unit = height / H
  const end = lookAt(REVEAL_END)
  const width = face.width * unit
  const tall = face.height * unit
  host.style.perspective = `${Math.round(2.6 * height)}px`
  Object.assign(holder.style, {
    position: 'absolute',
    left: `${x - width / 2}px`,
    top: `${y - tall / 2}px`,
    width: `${width}px`,
    height: `${tall}px`,
    transformStyle: 'preserve-3d',
    transform: `rotateX(${-end.tilt}deg) rotateY(${end.angle % 360}deg)`,
  })
  Object.assign(face.style, {
    display: 'block',
    width: '100%',
    height: '100%',
  })
  if (floor === null) return
  Object.assign(floor.style, {
    display: layout.wide ? 'block' : 'none',
    position: 'absolute',
    left: '0',
    // The floor is .045 of a height under the card's foot.
    top: `${tall + 0.09 * height - 2 * MARGIN * unit}px`,
    width: '100%',
    height: `${floor.height * unit}px`,
  })
}
