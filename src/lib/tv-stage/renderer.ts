// ============================================================
// TV stage renderer — the stage, drawn on a canvas at the TV's size
// ============================================================
//
// One frame of the stage from its state (model.ts) and the wall clock: the
// song's title and the score along the top, the pitch lane across the
// middle (lane.ts), and the lyrics below it, the line being sung filling
// word by word with the next line under it, all inside the 5% overscan
// margin (layout.ts); and while the song stands still, the paused screen
// over it all (pause-screen.ts, pause-paint.ts). Type is sized from the
// screen's height, so a line of lyrics reads the same from the sofa at any
// resolution. No lyric goes under 32 px at 1080 lines (REQ-TV-022): a long
// line wraps onto two rows rather than shrink (lyric-wrap.ts), and the next
// line, a preview, shrinks to that floor and is then cut short.
//
// The lane is the phone's zen ribbon drawn for a TV: the notes at their
// real pitch in an eased band, in yellow glass, the singer's pitch as one
// smooth curve judged as the ribbon judges it. Its glass is painted once
// per screen size into sprites the view keeps (sprites.ts), so a frame
// stamps them rather than paint them again.
//
// Plain canvas calls and no fonts of its own: the stage page loads nothing
// but itself.
//
// Tests: src/lib/tv-stage/renderer.test.ts, renderer.lyrics.test.ts,
// lane.test.ts, pause-screen.test.ts.

import type { LyricWindowSegment } from '@/lib/lyric-window-script'
import { drawLane, drawStageBackdrop } from './lane'
import type { TvStageLayout, TvStageSize } from './layout'
import { fitText, stageFont as font, tvStageLayout } from './layout'
import type { LyricPiece, LyricRowsInView, LyricWrap, MeasureAt, } from './lyric-wrap'
import { ELLIPSIS, lyricRowsInView, pieceFill, wrapLyricLine, } from './lyric-wrap'
import type { TvStageState } from './model'
import { tvStagePosition } from './model'
import { drawPauseScreen } from './pause-paint'
import { pauseScreenOf } from './pause-screen'
import type { SpriteCache, SpriteCanvasFactory } from './sprites'
import { createSpriteCache } from './sprites'
import type { TvStageWords } from './stage-words'
import { stageLine } from './stage-words'

/** The stage's colours: the lyrics' gold is the notes' yellow glass. */
export const TV_STAGE_COLORS = {
  background: '#0b0d12',
  title: 'rgba(237, 245, 255, 0.92)',
  sung: '#ffc15a',
  unsung: 'rgba(237, 245, 255, 0.92)',
  next: 'rgba(237, 245, 255, 0.48)',
  quiet: 'rgba(237, 245, 255, 0.55)',
} as const

/**
 * The lyrics' sizes at 1080 lines: the line being sung, the line waited for
 * in a rest, and the next line under the one being sung.
 */
export const SUNG_LINE_PX = 72
const WAITING_LINE_PX = 60
const NEXT_LINE_PX = 46

/** No lyric is drawn smaller than this at 1080 lines (REQ-TV-022). */
export const LYRIC_FLOOR_PX = 32

/** A wrapped line's rows sit this many times its size apart. */
export const LYRIC_ROW_PITCH = 1.2

/** What the stage keeps from frame to frame: its sprites, painted once per size. */
export interface TvStageView {
  readonly sprites: SpriteCache
  /**
   * Draws between the notes and the words, for a page that adds to the stage.
   * The next line, in the middle at the bottom, is `nextWidth` wide, 0 while
   * there is none.
   */
  readonly behindWords?: (
    ctx: CanvasRenderingContext2D,
    size: TvStageSize,
    nextWidth: number,
  ) => void
  /**
   * How much of the lyrics' width the next line may take, for a page that
   * draws beside it. All of it otherwise.
   */
  readonly nextLineShare?: () => number
}

/** A view for the stage page, its sprites on canvases from `factory`. */
export function createTvStageView(factory?: SpriteCanvasFactory): TvStageView {
  return { sprites: createSpriteCache(factory) }
}

/** The lyric segment being sung at `time`: the last one begun, or -1. */
export function segmentAt(
  lyrics: readonly LyricWindowSegment[],
  time: number,
): number {
  let found = -1
  for (let index = 0; index < lyrics.length; index += 1) {
    if (lyrics[index].at > time) break
    found = index
  }
  return found
}

/** How much of a word is lit at `time`, from 0 to 1. */
export function wordFill(
  word: readonly [number, number],
  time: number,
): number {
  const [start, lit] = word
  if (time <= start) return 0
  if (time >= lit || lit <= start) return 1
  return (time - start) / (lit - start)
}

function drawIdle(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  words: TvStageWords | undefined,
): void {
  const middle = layout.height / 2
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = TV_STAGE_COLORS.title
  ctx.font = font(700, 96 * layout.unit)
  ctx.fillText('Mercury Pitch', layout.width / 2, middle - 40 * layout.unit)
  ctx.fillStyle = TV_STAGE_COLORS.quiet
  ctx.font = font(500, 40 * layout.unit)
  ctx.fillText(
    stageLine(words, 'choose'),
    layout.width / 2,
    middle + 60 * layout.unit,
  )
}

/**
 * The title and the score along the top. `titleShown` (0 to 1) fades the
 * title out as the paused screen comes, which writes it large itself: one
 * title on the screen, never two.
 */
function drawHeader(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  title: string,
  { score, words }: TvStageState,
  titleShown: number,
): void {
  const middle = layout.header.y + layout.header.h / 2
  const right = layout.header.x + layout.header.w
  ctx.textBaseline = 'middle'
  if (titleShown > 0) {
    const alpha = ctx.globalAlpha
    ctx.globalAlpha = alpha * Math.min(1, titleShown)
    ctx.textAlign = 'left'
    ctx.fillStyle = TV_STAGE_COLORS.title
    ctx.font = font(600, 44 * layout.unit)
    ctx.fillText(
      fitText(ctx, title, layout.header.w * 0.6),
      layout.header.x,
      middle,
    )
    ctx.globalAlpha = alpha
  }
  ctx.textAlign = 'right'
  if (score === null) {
    ctx.fillStyle = TV_STAGE_COLORS.quiet
    ctx.font = font(500, 32 * layout.unit)
    ctx.fillText(stageLine(words, 'sing'), right, middle)
    return
  }
  ctx.fillStyle = TV_STAGE_COLORS.sung
  ctx.font = font(700, 64 * layout.unit)
  const share = `${String(score.pct)}${stageLine(words, 'percent')}`
  ctx.fillText(`${share}  ${score.grade}`, right, middle)
}

/** The least whole size a lyric may take on this screen (REQ-TV-022). */
export function lyricFloorPx(layout: TvStageLayout): number {
  // A hair under first, so a floor that is a whole number stays itself.
  return Math.ceil(LYRIC_FLOOR_PX * layout.unit - 1e-9)
}

/** Where the lyrics' lines are centred: the one sung, and the next under it. */
export function lyricSpots(layout: TvStageLayout): {
  readonly current: number
  readonly next: number
} {
  const box = layout.lyrics
  return { current: box.y + box.h * 0.32, next: box.y + box.h * 0.78 }
}

function measureAt(ctx: CanvasRenderingContext2D, weight: number): MeasureAt {
  return (px) => {
    ctx.font = font(weight, px)
    return (text) => ctx.measureText(text).width
  }
}

/**
 * How a block of lyrics is painted: its weight, its colour, and how far each
 * of its words is lit.
 */
interface LyricPaint {
  readonly weight: number
  readonly color: string
  readonly fill: (word: number) => number
}

/** The line being sung is bold; the line waited for and the next one less. */
const SUNG_WEIGHT = 700
const PLAIN_WEIGHT = 600

/** A line's wrap and the screen it was worked out for. */
interface KeptWrap {
  readonly screen: string
  readonly wrap: LyricWrap
}

// Worked out once per line and screen, not every frame: finding a long
// line's size measures it at several sizes, and a TV draws sixty frames a
// second. Keyed by the segment, which the song message holds for as long as
// the song is on; a new message brings new segments, and the old ones go.
const WRAPS = new WeakMap<LyricWindowSegment, KeptWrap>()

/**
 * The segment's line wrapped for this screen: the words being sung, or in a
 * rest the line waited for.
 */
function wrapOf(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  segment: LyricWindowSegment,
): LyricWrap {
  const screen = `${String(layout.width)}x${String(layout.height)}`
  const kept = WRAPS.get(segment)
  if (kept?.screen === screen) return kept.wrap
  const waiting = segment.current.length === 0
  const words = waiting
    ? (segment.next ?? '').split(/\s+/u).filter((word) => word !== '')
    : segment.current
  const wrap = wrapLyricLine(
    words,
    measureAt(ctx, waiting ? PLAIN_WEIGHT : SUNG_WEIGHT),
    {
      width: layout.lyrics.w,
      largest: Math.round(
        (waiting ? WAITING_LINE_PX : SUNG_LINE_PX) * layout.unit,
      ),
      floor: lyricFloorPx(layout),
    },
  )
  WRAPS.set(segment, { screen, wrap })
  return wrap
}

/** A piece of a word, lit from the left up to `fill` of its width. */
function drawPiece(
  ctx: CanvasRenderingContext2D,
  piece: LyricPiece,
  at: { readonly x: number; readonly y: number; readonly px: number },
  fill: number,
  color: string,
): void {
  ctx.fillStyle = fill >= 1 ? TV_STAGE_COLORS.sung : color
  ctx.fillText(piece.text, at.x, at.y)
  if (fill <= 0 || fill >= 1) return
  ctx.save()
  ctx.beginPath()
  ctx.rect(at.x, at.y - at.px, piece.width * fill, at.px * 2)
  ctx.clip()
  ctx.fillStyle = TV_STAGE_COLORS.sung
  ctx.fillText(piece.text, at.x, at.y)
  ctx.restore()
}

/**
 * A wrapped line's rows in view, each centred, the block centred on `y`; an
 * ellipsis ends the last row while more of the line follows.
 */
function drawWrapped(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  block: { readonly wrap: LyricWrap; readonly view: LyricRowsInView },
  at: { readonly y: number; readonly paint: LyricPaint },
): void {
  const { wrap, view } = block
  ctx.font = font(at.paint.weight, wrap.px)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  const last = view.rows.length - 1
  view.rows.forEach((row, index) => {
    const ellipsis = view.more && index === last
    const width = row.width + (ellipsis ? wrap.space + wrap.ellipsis : 0)
    const left = layout.width / 2 - width / 2
    const y = at.y + (index - last / 2) * wrap.px * LYRIC_ROW_PITCH
    for (const piece of row.pieces) {
      const fill = pieceFill(piece, at.paint.fill(piece.word))
      const place = { x: left + piece.x, y, px: wrap.px }
      drawPiece(ctx, piece, place, fill, at.paint.color)
    }
    if (!ellipsis) return
    ctx.fillStyle = at.paint.color
    ctx.fillText(ELLIPSIS, left + row.width + wrap.space, y)
  })
}

/**
 * The line being sung, each word filling as it is sung, the fill running on
 * from one row into the next.
 */
function drawSungLine(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  segment: LyricWindowSegment,
  at: { readonly position: number; readonly y: number },
): void {
  const fill = (word: number): number => {
    const timing = segment.words[word]
    return timing === undefined ? 0 : wordFill(timing, at.position)
  }
  // The rows on screen follow the words that fill over time. A line with no
  // timing arrives with every word lit from its first moment (lyric-glance),
  // which would open a long one on its last rows; it opens on its first.
  const sweeping = (word: number): number => {
    const timing = segment.words[word]
    return timing === undefined || timing[1] <= timing[0] ? 0 : fill(word)
  }
  const wrap = wrapOf(ctx, layout, segment)
  const paint = { weight: SUNG_WEIGHT, color: TV_STAGE_COLORS.unsung, fill }
  const view = lyricRowsInView(wrap, sweeping)
  drawWrapped(ctx, layout, { wrap, view }, { y: at.y, paint })
}

/** In a rest, the line coming next, quiet, waiting where it will be sung. */
function drawWaitingLine(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  segment: LyricWindowSegment,
  y: number,
): void {
  const unlit = (): number => 0
  const wrap = wrapOf(ctx, layout, segment)
  const paint = {
    weight: PLAIN_WEIGHT,
    color: TV_STAGE_COLORS.quiet,
    fill: unlit,
  }
  const view = lyricRowsInView(wrap, unlit)
  drawWrapped(ctx, layout, { wrap, view }, { y, paint })
}

/** The next line as it fits: its words, their size, and how wide they are. */
interface NextLine {
  readonly text: string
  readonly px: number
  readonly width: number
}

/**
 * The next line while one is sung, for one row: shrunk to fit `room`, but not
 * under the floor, and past that cut short. It is a preview; it is shown whole
 * once it is the line being sung. Never bigger than the line being sung, which
 * may have shrunk to fit its two rows.
 */
function nextLineOf(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  segment: LyricWindowSegment | undefined,
  room: number,
): NextLine | null {
  if (segment === undefined || segment.current.length === 0) return null
  if (segment.next === null) return null
  const sungPx = wrapOf(ctx, layout, segment).px
  const largest = Math.min(NEXT_LINE_PX * layout.unit, sungPx)
  ctx.font = font(PLAIN_WEIGHT, largest)
  const natural = ctx.measureText(segment.next).width
  const fitting =
    natural > room ? Math.floor((largest * room) / natural) : largest
  const px = Math.max(lyricFloorPx(layout), fitting)
  ctx.font = font(PLAIN_WEIGHT, px)
  const text = fitText(ctx, segment.next, room)
  return { text, px, width: ctx.measureText(text).width }
}

function drawNextLine(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  { text, px }: NextLine,
): void {
  ctx.font = font(PLAIN_WEIGHT, px)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = TV_STAGE_COLORS.next
  ctx.fillText(text, layout.width / 2, lyricSpots(layout).next)
}

function drawLyrics(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  segment: LyricWindowSegment,
  position: number,
): void {
  const y = lyricSpots(layout).current
  if (segment.current.length > 0) {
    drawSungLine(ctx, layout, segment, { position, y })
    return
  }
  // A rest or the intro: what comes next, waiting where it will be sung.
  if (segment.next !== null) drawWaitingLine(ctx, layout, segment, y)
}

/** One frame of the stage, at `nowMs` on the wall clock. */
export function drawTvStage(
  ctx: CanvasRenderingContext2D,
  state: TvStageState,
  nowMs: number,
  size: TvStageSize,
  view: TvStageView,
): void {
  const layout = tvStageLayout(size.width, size.height)
  view.sprites.screen(size.width, size.height)
  const song = state.song
  const background = TV_STAGE_COLORS.background
  if (
    song === null ||
    !drawStageBackdrop(ctx, layout, view.sprites, background)
  ) {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, size.width, size.height)
  }
  if (song === null) {
    drawIdle(ctx, layout, state.words)
    return
  }
  const position = tvStagePosition(state, nowMs)
  const paused = pauseScreenOf(state, nowMs)?.shown ?? 0
  drawHeader(ctx, layout, song.title, state, 1 - paused)
  drawLane(ctx, layout, state, position, view.sprites)
  const segment = song.lyrics[segmentAt(song.lyrics, position)] as
    | LyricWindowSegment
    | undefined
  const room = layout.lyrics.w * (view.nextLineShare?.() ?? 1)
  const next = nextLineOf(ctx, layout, segment, room)
  view.behindWords?.(ctx, size, next?.width ?? 0)
  if (segment !== undefined) drawLyrics(ctx, layout, segment, position)
  if (next !== null) drawNextLine(ctx, layout, next)
  drawPauseScreen(ctx, layout, state, { nowMs, sprites: view.sprites })
}
