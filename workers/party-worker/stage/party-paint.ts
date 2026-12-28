// ============================================================
// Party stage paint — what a party adds to the app's TV stage
// ============================================================
//
// Drawn over each frame of the stage: who is singing, at the top right in their
// own colour, with the share of notes they hit while their phone listens, and a
// count-in, three dots over a line that waits, one going out with each second
// before it starts.

import type { TvStageLayout } from '@/lib/tv-stage/layout'
import { fitText, stageFont } from '@/lib/tv-stage/layout'
import type { TvStageState } from '@/lib/tv-stage/model'
import { tvStagePosition } from '@/lib/tv-stage/model'
import { pauseScreenOf } from '@/lib/tv-stage/pause-screen'
import type { TvStageSong } from '@/lib/tv-stage/protocol'
import { lyricSpots, segmentAt, TV_STAGE_COLORS } from '@/lib/tv-stage/renderer'
import type { MicSignState } from '../client/stage-api'
import type { TvMicSign } from './mic-sign'
import { micSignBounds } from './mic-sign'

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

/** Vertical centre and radius of the count-in dots, clear of lane and lyrics. */
export function countInDot(layout: TvStageLayout): {
  readonly y: number
  readonly radius: number
} {
  const { unit } = layout
  if (layout.mode === 'big-pitch') {
    return { y: layout.lane.y + layout.lane.h + 15 * unit, radius: 9 * unit }
  }
  return { y: lyricSpots(layout).current - 100 * unit, radius: 11 * unit }
}

function drawDots(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  lit: number,
): void {
  const { unit } = layout
  const { y, radius } = countInDot(layout)
  for (let dot = 0; dot < DOTS; dot += 1) {
    ctx.beginPath()
    ctx.arc(
      layout.width / 2 + (dot - (DOTS - 1) / 2) * 44 * unit,
      y,
      radius,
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
  /** The colour their name has everywhere. */
  readonly ink: string
  /** Their phone is the microphone. */
  readonly listening: boolean
  /** The notes hit so far, 0 to 100, or null before there are enough. */
  readonly score: number | null
  readonly now: number
  /** Song position in seconds for count-in dots (defaults to tvStagePosition). */
  readonly position?: number
  /** State of the TV mic sign on the pitch lane, or null when hidden. */
  readonly mic?: MicSignState | null
  /** Current voice loudness 0..1 (levelFromRms) for the listening waves. */
  readonly micLevel?: number
  /** Stateful mic sign painter shared across frames. */
  readonly micSign?: TvMicSign
}

/** Width used on the right side of the header by singer name + score reserve. */
export function partyHeaderRightWidth(
  ctx: CanvasRenderingContext2D,
  { header, unit }: TvStageLayout,
  party: Pick<PartySinger, 'singer' | 'listening'>,
): number {
  let width = 0
  if (party.listening) {
    ctx.font = stageFont(700, 64 * unit)
    width += ctx.measureText('100%').width
  }
  if (party.singer !== '') {
    ctx.font = stageFont(700, 44 * unit)
    const nameWidth = Math.min(
      ctx.measureText(party.singer).width,
      header.w * 0.3,
    )
    width += (width > 0 ? 28 * unit : 0) + nameWidth
  }
  return width
}

function drawSinger(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  party: PartySinger,
): void {
  const { header, unit } = layout
  const { singer, ink, listening, score } = party
  if (header.h <= 0) {
    // Queue-open compact stage: title & singer live in the sidebar; place live
    // percentage cleanly inside the pitch panel bar left of the mic sign.
    if (!listening || score === null) return
    ctx.save()
    ctx.font = stageFont(600, 32 * unit)
    const micText = party.mic === 'listening' ? 'Listening' : ''
    const micWidth = micText === '' ? 0 : ctx.measureText(micText).width
    const bounds = micSignBounds(layout, micWidth)
    const right =
      party.mic !== undefined && party.mic !== null
        ? bounds.left - 18 * unit
        : layout.lane.x + layout.lane.w - 30 * unit
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = TV_STAGE_COLORS.sung
    ctx.font = stageFont(700, 34 * unit)
    ctx.fillText(`${score}%`, right, bounds.cy)
    ctx.restore()
    return
  }
  const middle = header.y + header.h / 2
  let right = header.x + header.w
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  // The name moves once, for the first score, and then stands still: there is
  // room for three digits.
  if (listening && score !== null) {
    ctx.fillStyle = TV_STAGE_COLORS.sung
    ctx.font = stageFont(700, 64 * unit)
    ctx.fillText(`${score}%`, right, middle)
    right -= ctx.measureText('100%').width + 28 * unit
  }
  if (singer === '') return
  ctx.fillStyle = ink
  ctx.font = stageFont(700, 44 * unit)
  ctx.fillText(fitText(ctx, singer, header.w * 0.3), right, middle)
}

export function drawParty(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  state: TvStageState,
  party: PartySinger,
): void {
  if (state.song === null) return
  drawSinger(ctx, layout, party)
  if (party.micSign !== undefined && party.mic !== undefined) {
    const paused = pauseScreenOf(state, party.now)?.shown ?? 0
    party.micSign.draw(ctx, layout, {
      state: party.mic,
      level: party.micLevel ?? 0,
      nowMs: party.now,
      paused,
    })
  }
  if (state.clock?.playing !== true) return
  const position = party.position ?? tvStagePosition(state, party.now)
  const lit = countIn(state.song.lyrics, position)
  if (lit !== null) drawDots(ctx, layout, lit)
}
