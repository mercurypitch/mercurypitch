// ============================================================
// TV stage without vocals: the line where the notes would be
// ============================================================
//
// An instrumental has no notes to follow, and a lane with nothing in it looks
// broken. So the lane goes, the lyrics get its room (layout.ts, `noLane`), and
// one line stands where it was and says why, for the whole song. It covers
// nothing, and nothing moves, save when the vocal is read as the song plays. With no lyrics
// either, the song's name has the screen, over the same line.
//
// Only for a song whose sender says that nobody sings in it (protocol.ts): one
// whose notes are still to come, or couldn't be read, keeps its lane.
//
// Tests: src/lib/tv-stage/no-vocals.test.ts.

import type { TvStageLayout } from './layout'
import { fitText, stageFont } from './layout'
import type { LyricRowsInView, LyricWrap, LyricWrapLimits } from './lyric-wrap'
import { ELLIPSIS, lyricRowsInView, wrapLyricLine } from './lyric-wrap'
import type { TvStageSong } from './protocol'
import type { TvStageWords } from './stage-words'
import { stageLine } from './stage-words'

const LINE_PX = 36
/** On two rows, which the strip holds at this size. */
const LINE_TWO_ROWS_PX = 30
/**
 * Kept free at the strip's right end: the party's microphone sign stands
 * there, at the line's own height, with "Connecting" at its longest
 * (workers/party-worker/stage/mic-sign.ts).
 */
const SIGN_ROOM = 300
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
  const width = lane.w - SIGN_ROOM * unit
  const middle = lane.y + lane.h / 2
  const line = stageLine(words, 'noVocals')
  ctx.textBaseline = 'middle'
  ctx.font = stageFont(600, LINE_PX * unit)
  ctx.fillStyle = LINE_COLOR
  if (ctx.measureText(line).width <= width) {
    ctx.textAlign = 'left'
    ctx.fillText(line, lane.x, middle)
    return
  }
  const px = Math.floor(LINE_TWO_ROWS_PX * unit)
  const block = lineBlock(ctx, line, 600, { width, largest: px, floor: px })
  drawBlock(ctx, block, 600, middle, () => lane.x)
}

interface Block {
  readonly key: string
  readonly wrap: LyricWrap
  readonly view: LyricRowsInView
}

/** Words on rows, measured once per text and screen, not every frame. */
function createBlock() {
  let kept: Block | null = null
  return (
    ctx: CanvasRenderingContext2D,
    text: string,
    weight: number,
    limits: LyricWrapLimits,
  ): Block => {
    // The font the caller set tells one typeface from another.
    const key = [Math.round(limits.width), limits.largest, ctx.font, text].join(
      ':',
    )
    if (kept?.key === key) return kept
    const wrap = wrapLyricLine(
      text.split(/\s+/u).filter((word) => word !== ''),
      (px) => {
        ctx.font = stageFont(weight, px)
        return (part) => ctx.measureText(part).width
      },
      limits,
    )
    kept = { key, wrap, view: lyricRowsInView(wrap, () => 0) }
    return kept
  }
}
const lineBlock = createBlock()
const nameBlock = createBlock()

/** Two rows at most round `middle`, each from where `leftOf` its width says. */
function drawBlock(
  ctx: CanvasRenderingContext2D,
  { wrap, view }: Block,
  weight: number,
  middle: number,
  leftOf: (width: number) => number,
): void {
  ctx.font = stageFont(weight, wrap.px)
  ctx.textAlign = 'left'
  const last = view.rows.length - 1
  view.rows.forEach((row, index) => {
    const isCut = view.more && index === last
    const left = leftOf(row.width + (isCut ? wrap.ellipsis : 0))
    const y = middle + (index - last / 2) * wrap.px * ROW_PITCH
    for (const piece of row.pieces) ctx.fillText(piece.text, left + piece.x, y)
    if (isCut) ctx.fillText(ELLIPSIS, left + row.width, y)
  })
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
  const block = nameBlock(ctx, name, 700, {
    width: layout.lyrics.w,
    largest: Math.round(NAME_PX * unit),
    floor: Math.ceil(NAME_FLOOR_PX * unit),
  })
  const { px } = block.wrap
  const middle = height * 0.47
  ctx.textBaseline = 'middle'
  ctx.fillStyle = NAME_COLOR
  drawBlock(ctx, block, 700, middle, (wide) => (width - wide) / 2)
  ctx.textAlign = 'center'
  ctx.font = stageFont(600, LINE_PX * unit)
  ctx.fillStyle = LINE_COLOR
  ctx.fillText(
    fitText(ctx, stageLine(words, 'noVocals'), layout.lyrics.w),
    width / 2,
    middle +
      ((block.view.rows.length - 1) / 2) * px * ROW_PITCH +
      px / 2 +
      LINE_GAP * unit,
  )
  ctx.restore()
}
