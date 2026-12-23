// ============================================================
// Party stage paint — what a party adds to the app's TV stage
// ============================================================
//
// Drawn over each frame of the stage: who is singing, at the top right in the
// colour the intro card called them up in, and a count-in, three dots over a
// line that waits, one going out with each second before it starts.

import type { TvStageLayout, TvStageSize } from '@/lib/tv-stage/layout'
import { fitText, stageFont, tvStageLayout } from '@/lib/tv-stage/layout'
import type { TvStageState } from '@/lib/tv-stage/model'
import { tvStagePosition } from '@/lib/tv-stage/model'
import type { TvStageSong } from '@/lib/tv-stage/protocol'
import { lyricSpots, segmentAt, TV_STAGE_COLORS } from '@/lib/tv-stage/renderer'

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

export function drawParty(
  ctx: CanvasRenderingContext2D,
  size: TvStageSize,
  state: TvStageState,
  { singer, now }: { readonly singer: string; readonly now: number },
): void {
  if (state.song === null) return
  const layout = tvStageLayout(size.width, size.height)
  const { header, unit } = layout
  if (singer !== '') {
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = SINGER_COLOR
    ctx.font = stageFont(700, 44 * unit)
    ctx.fillText(
      fitText(ctx, singer, header.w * 0.35),
      header.x + header.w,
      header.y + header.h / 2,
    )
  }
  if (state.clock?.playing !== true) return
  const lit = countIn(state.song.lyrics, tvStagePosition(state, now))
  if (lit !== null) drawDots(ctx, layout, lit)
}
