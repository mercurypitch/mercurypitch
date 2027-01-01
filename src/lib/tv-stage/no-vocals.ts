// ============================================================
// TV stage without vocals: the line where the notes would be
// ============================================================
//
// An instrumental has no notes to follow, and a lane with nothing in it looks
// broken. So the lane goes, the lyrics get its room (layout.ts, `noLane`), and
// one line stands where it was and says why, for the whole song. It covers
// nothing, and nothing moves while somebody reads or sings. With no lyrics
// either, the song's name has the screen, over the same line.
//
// Only for a song whose sender says that nobody sings in it (protocol.ts): one
// whose notes are still to come, or couldn't be read, keeps its lane.
//
// Tests: src/lib/tv-stage/no-vocals.test.ts.

import type { TvStageLayout } from './layout'
import { fitText, stageFont } from './layout'
import type { LyricRowsInView, LyricWrap } from './lyric-wrap'
import { ELLIPSIS, lyricRowsInView, wrapLyricLine } from './lyric-wrap'
import type { TvStageSong } from './protocol'
import type { TvStageWords } from './stage-words'
import { stageLine } from './stage-words'

const LINE_PX = 36
const NAME_PX = 104
const NAME_FLOOR_PX = 64
/** A wrapped name's rows, and the line under it, this far apart. */
const ROW_PITCH = 1.15
const LINE_GAP = 74
const LINE_COLOR = 'rgba(237, 245, 255, 0.76)'
const NAME_COLOR = 'rgba(237, 245, 255, 0.92)'

/** Nobody sings in it, and there isn't a note that says otherwise. */
export const hasNoVocals = (song: TvStageSong | null): boolean =>
  song !== null && song.noVocals === true && song.notes.length === 0

/** The line, where the lane would be. */
export function drawNoVocals(
  ctx: CanvasRenderingContext2D,
  { lane, unit }: TvStageLayout,
  words: TvStageWords | undefined,
): void {
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.font = stageFont(600, LINE_PX * unit)
  ctx.fillStyle = LINE_COLOR
  ctx.fillText(
    fitText(ctx, stageLine(words, 'noVocals'), lane.w),
    lane.x,
    lane.y + lane.h / 2,
  )
}

interface NameBlock {
  readonly key: string
  readonly wrap: LyricWrap
  readonly view: LyricRowsInView
}

// Measured once per song and screen, not every frame.
let kept: NameBlock | null = null

function nameBlock(
  ctx: CanvasRenderingContext2D,
  { lyrics, unit }: TvStageLayout,
  name: string,
): NameBlock {
  const key = `${String(Math.round(lyrics.w))}:${unit.toFixed(3)}:${ctx.font}:${name}`
  if (kept?.key === key) return kept
  const wrap = wrapLyricLine(
    name.split(/\s+/u).filter((word) => word !== ''),
    (px) => {
      ctx.font = stageFont(700, px)
      return (text) => ctx.measureText(text).width
    },
    {
      width: lyrics.w,
      largest: Math.round(NAME_PX * unit),
      floor: Math.ceil(NAME_FLOOR_PX * unit),
    },
  )
  kept = { key, wrap, view: lyricRowsInView(wrap, () => 0) }
  return kept
}

/**
 * The song's name in the middle, on two rows at most, and the line under it.
 * `shown` (0 to 1) fades both out as the paused screen comes, which writes the
 * name itself.
 */
export function drawNameAlone(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  name: string,
  words: TvStageWords | undefined,
  shown: number,
): void {
  if (shown <= 0) return
  const { unit, width, height } = layout
  ctx.save()
  ctx.globalAlpha *= Math.min(1, shown)
  // The same font before each look, so the key tells one typeface from another.
  ctx.font = stageFont(700, NAME_PX * unit)
  const { wrap, view } = nameBlock(ctx, layout, name)
  ctx.font = stageFont(700, wrap.px)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = NAME_COLOR
  const last = view.rows.length - 1
  const middle = height * 0.47
  view.rows.forEach((row, index) => {
    const isCut = view.more && index === last
    const wide = row.width + (isCut ? wrap.ellipsis : 0)
    const left = width / 2 - wide / 2
    const y = middle + (index - last / 2) * wrap.px * ROW_PITCH
    for (const piece of row.pieces) ctx.fillText(piece.text, left + piece.x, y)
    if (isCut) ctx.fillText(ELLIPSIS, left + row.width, y)
  })
  ctx.textAlign = 'center'
  ctx.font = stageFont(600, LINE_PX * unit)
  ctx.fillStyle = LINE_COLOR
  ctx.fillText(
    fitText(ctx, stageLine(words, 'noVocals'), layout.lyrics.w),
    width / 2,
    middle + (last / 2) * wrap.px * ROW_PITCH + wrap.px / 2 + LINE_GAP * unit,
  )
  ctx.restore()
}
