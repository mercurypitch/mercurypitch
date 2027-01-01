// ============================================================
// TV stage lyric rows — a line's words, unsung, lit, and the one under way
// ============================================================
//
// A word being sung fills with gold from its left. Written word by word, a
// line costs a frame a text for every word and two for the one under way. So
// each row is painted once in both its looks (stills.ts), unsung and, below
// that, lit, and a frame stamps what it shows of either: the words behind the
// voice lit, the ones ahead of it unsung, and over the one under way the lit
// look as far as it is sung.
//
// Tests: src/lib/tv-stage/lyric-rows.test.ts, renderer.lyrics.test.ts.

import { stageFont } from './layout'
import type { LyricPiece, LyricRow } from './lyric-wrap'
import { ELLIPSIS, pieceFill } from './lyric-wrap'
import type { Still, StillBox, Stills } from './stills'
import { stampStill, wholeBox } from './stills'

/** How a line is painted, and how far each of its words is lit. */
export interface LyricPaint {
  readonly weight: number
  readonly color: string
  /** The colour of what has been sung, or null for a line that only waits. */
  readonly lit: string | null
  readonly fill: (word: number) => number
}

/** A row of a line, and where it goes. */
export interface PlacedRow {
  /** Which row on the stage it is: each has one picture. */
  readonly slot: string
  readonly row: LyricRow
  /** Its left edge, its middle, and the size of its type. */
  readonly left: number
  readonly y: number
  readonly px: number
  /** Where the ellipsis that ends it goes, or null. */
  readonly ellipsisX: number | null
  readonly width: number
}

/** Writes the row `down` pixels lower, each word lit as far as `fill` says. */
function writeRow(
  ctx: CanvasRenderingContext2D,
  placed: PlacedRow,
  paint: LyricPaint,
  down = 0,
): void {
  const { left, px } = placed
  const y = placed.y + down
  ctx.font = stageFont(paint.weight, px)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  for (const piece of placed.row.pieces) {
    const x = left + piece.x
    const fill = pieceFill(piece, paint.fill(piece.word))
    const lit = paint.lit ?? paint.color
    ctx.fillStyle = fill >= 1 ? lit : paint.color
    ctx.fillText(piece.text, x, y)
    if (fill <= 0 || fill >= 1) continue
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y - px, piece.width * fill, px * 2)
    ctx.clip()
    ctx.fillStyle = lit
    ctx.fillText(piece.text, x, y)
    ctx.restore()
  }
  if (placed.ellipsisX === null) return
  ctx.fillStyle = paint.color
  ctx.fillText(ELLIPSIS, placed.ellipsisX, y)
}

const ALL_UNSUNG = (): number => 0
const ALL_LIT = (): number => 1

/** Room for one look of the row, its accents and its tails. */
const lookBox = ({ left, width, y, px }: PlacedRow): StillBox =>
  wholeBox(left - px / 2, y - px, width + px, px * 2)

/** The row's picture, once it stands still: unsung, and lit right below. */
function rowStill(
  stills: Stills,
  placed: PlacedRow,
  paint: LyricPaint,
): Still | null {
  const { row, left, y, px, ellipsisX } = placed
  const { weight, color, lit } = paint
  return stills.of({
    slot: placed.slot,
    of: [row, left, y, px, ellipsisX, weight, color, lit],
    box: () => {
      const box = lookBox(placed)
      return lit === null ? box : { ...box, h: box.h * 2 }
    },
    draw: (to) => {
      writeRow(to, placed, { ...paint, fill: ALL_UNSUNG })
      if (lit === null) return
      writeRow(to, placed, { ...paint, fill: ALL_LIT }, lookBox(placed).h)
    },
  })
}

/** A whole pixel between two words, where neither has any ink. */
const between = (left: number, one: LyricPiece, next: LyricPiece): number =>
  Math.round(left + (one.x + one.width + next.x) / 2)

/** Stamps the row from its picture, lit as far as it is sung. */
function stampRow(
  ctx: CanvasRenderingContext2D,
  still: Still,
  placed: PlacedRow,
  paint: LyricPaint,
): void {
  const { x, y, w } = still.box
  const h = paint.lit === null ? still.box.h : still.box.h / 2
  const stamp = (from: number, to: number, isLit: boolean): void => {
    if (to > from)
      stampStill(ctx, still, { x: from, y, w: to - from, h }, isLit ? h : 0)
  }
  const { pieces } = placed.row
  const fills = pieces.map((piece) => pieceFill(piece, paint.fill(piece.word)))
  // Words next to each other in the same look go in one piece.
  let from = x
  for (let at = 1; at < pieces.length; at += 1) {
    const wasLit = fills[at - 1] >= 1
    if (fills[at] >= 1 === wasLit) continue
    const to = between(placed.left, pieces[at - 1], pieces[at])
    stamp(from, to, wasLit)
    from = to
  }
  stamp(from, x + w, fills[fills.length - 1] >= 1)
  const alpha = ctx.globalAlpha
  pieces.forEach((piece, at) => {
    if (fills[at] <= 0 || fills[at] >= 1) return
    const start = placed.left + piece.x
    const edge = start + piece.width * fills[at]
    const whole = Math.floor(edge)
    stamp(Math.floor(start), whole, true)
    // The pixel the edge runs through is lit by as much of it as is sung.
    ctx.globalAlpha = alpha * (edge - whole)
    stamp(whole, whole + 1, true)
    ctx.globalAlpha = alpha
  })
}

/** Draws a row of a line, from its picture once there is one. */
export function drawLyricRow(
  ctx: CanvasRenderingContext2D,
  stills: Stills,
  placed: PlacedRow,
  paint: LyricPaint,
): void {
  const still = rowStill(stills, placed, paint)
  if (still === null) writeRow(ctx, placed, paint)
  else stampRow(ctx, still, placed, paint)
}
