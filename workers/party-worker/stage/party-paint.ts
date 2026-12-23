// ============================================================
// Party stage paint — what a party adds to the app's TV stage
// ============================================================
//
// Drawn over each frame of the stage: who is singing, at the top right in the
// colour the intro card called them up in, with the share of notes they hit
// while their phone listens, and a count-in, three dots over a line that
// waits, one going out with each second before it starts.

import type { TvStageLayout, TvStageSize } from '@/lib/tv-stage/layout'
import { fitText, stageFont, tvStageLayout } from '@/lib/tv-stage/layout'
import type { TvStageState } from '@/lib/tv-stage/model'
import { tvStagePosition } from '@/lib/tv-stage/model'
import type { TvStageSong } from '@/lib/tv-stage/protocol'
import { lyricSpots, segmentAt, TV_STAGE_COLORS } from '@/lib/tv-stage/renderer'
import { roundedPath } from '@/lib/tv-stage/sprites'

/** --stage in public/brand.css. */
const SINGER_COLOR = '#ff9ad5'
const DOTS = 3
const DOT_GONE = 'rgba(237, 245, 255, 0.2)'

/**
 * The dots still lit at `position`: one for each second, or part of one, until
 * the waiting line starts. Null while a line is sung, or the wait is longer.
 */
export function countIn(
  lyrics: TvStageSong['lyrics'],
  position: number,
): number | null {
  const at = segmentAt(lyrics, position)
  if (at >= 0 && lyrics[at].current.length > 0) return null
  const next = lyrics.at(at + 1)
  if (next === undefined || next.current.length === 0) return null
  const left = Math.ceil(next.at - position)
  return left >= 1 && left <= DOTS ? left : null
}

function drawDots(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  lit: number,
): void {
  const { unit } = layout
  // Clear of a waiting line that takes two rows.
  const y = lyricSpots(layout).current - 100 * unit
  for (let dot = 0; dot < DOTS; dot += 1) {
    ctx.beginPath()
    ctx.arc(
      layout.width / 2 + (dot - (DOTS - 1) / 2) * 44 * unit,
      y,
      11 * unit,
      0,
      Math.PI * 2,
    )
    ctx.fillStyle = dot < lit ? TV_STAGE_COLORS.sung : DOT_GONE
    ctx.fill()
  }
}

export interface PartySinger {
  /** '' where the page beside the stage already names them. */
  readonly singer: string
  /** Their phone is the microphone. */
  readonly listening: boolean
  /** The notes hit so far, 0 to 100, or null before there are enough. */
  readonly score: number | null
  readonly now: number
}

/** A microphone, `size` tall, its left edge at `left`. */
function drawMic(
  ctx: CanvasRenderingContext2D,
  at: { readonly left: number; readonly middle: number },
  size: number,
): void {
  const x = at.left + size * 0.33
  const top = at.middle - size / 2
  ctx.fillStyle = TV_STAGE_COLORS.sung
  ctx.strokeStyle = TV_STAGE_COLORS.sung
  ctx.lineWidth = size * 0.09
  ctx.lineCap = 'round'
  const head = { x: x - size * 0.14, y: top, w: size * 0.28, h: size * 0.56 }
  roundedPath(ctx, head, head.w / 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(x, top + size * 0.42, size * 0.28, 0, Math.PI)
  ctx.moveTo(x, top + size * 0.7)
  ctx.lineTo(x, top + size * 0.95)
  ctx.stroke()
}

function drawSinger(
  ctx: CanvasRenderingContext2D,
  { header, unit }: TvStageLayout,
  { singer, listening, score }: PartySinger,
): void {
  const middle = header.y + header.h / 2
  let right = header.x + header.w
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  if (listening) {
    ctx.fillStyle = TV_STAGE_COLORS.sung
    ctx.font = stageFont(700, 64 * unit)
    // Room for three digits, so the name stands still from the first note on.
    const left = right - ctx.measureText('100%').width
    if (score === null) drawMic(ctx, { left, middle }, 52 * unit)
    else ctx.fillText(`${score}%`, right, middle)
    right = left - 28 * unit
  }
  if (singer === '') return
  ctx.fillStyle = SINGER_COLOR
  ctx.font = stageFont(700, 44 * unit)
  ctx.fillText(fitText(ctx, singer, header.w * 0.3), right, middle)
}

export function drawParty(
  ctx: CanvasRenderingContext2D,
  size: TvStageSize,
  state: TvStageState,
  party: PartySinger,
): void {
  if (state.song === null) return
  const layout = tvStageLayout(size.width, size.height)
  drawSinger(ctx, layout, party)
  if (state.clock?.playing !== true) return
  const lit = countIn(state.song.lyrics, tvStagePosition(state, party.now))
  if (lit !== null) drawDots(ctx, layout, lit)
}
