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
// stamps them rather than paint them again. So does text that stands still
// (stills.ts, lyric-rows.ts), and what has been measured is remembered
// (remembered.ts): a TV's browser pays for each text and each order it gets.
//
// Plain canvas calls and no fonts of its own: the stage page loads nothing
// but itself.
//
// Tests: src/lib/tv-stage/renderer.test.ts, renderer.lyrics.test.ts,
// lane.test.ts, pause-screen.test.ts.

import type { LyricWindowSegment } from '@/lib/lyric-window-script'
import type { LyricSpots } from './big-lyrics-plan'
import { planBigLyrics } from './big-lyrics-plan'
import { drawLane, drawStageBackdrop } from './lane'
import type { TvStageLayout, TvStageLayoutMode, TvStageSize } from './layout'
import { fitText, stageFont as font, tvStageLayout } from './layout'
import type { LyricPaint } from './lyric-rows'
import { drawLyricRow } from './lyric-rows'
import type { LyricRowsInView, LyricWrap, MeasureAt } from './lyric-wrap'
import { lyricRowsInView, wrapLyricLine } from './lyric-wrap'
import type { TvStageState } from './model'
import { silentFor, tvStagePosition } from './model'
import { drawNameAlone, drawNoVocals, hasNoVocals } from './no-vocals'
import { drawPauseScreen } from './pause-paint'
import { pauseScreenOf } from './pause-screen'
import { remembered } from './remembered'
import type { SpriteCache, SpriteCanvasFactory } from './sprites'
import { createSpriteCache } from './sprites'
import type { TvStageWords } from './stage-words'
import { stageLine } from './stage-words'
import { drawStillText } from './stills'

/** The stage's colours: the lyrics' gold is the notes' yellow glass. */
export const TV_STAGE_COLORS = {
  background: '#0b0d12',
  title: 'rgba(237, 245, 255, 0.92)',
  sung: '#ffc15a',
  unsung: 'rgba(237, 245, 255, 0.92)',
  next: 'rgba(237, 245, 255, 0.48)',
  nextBig: 'rgba(237, 245, 255, 0.76)',
  nextPitch: 'rgba(237, 245, 255, 0.6)',
  context: 'rgba(237, 245, 255, 0.56)',
  quiet: 'rgba(237, 245, 255, 0.55)',
} as const

/**
 * The lyrics' sizes at 1080 lines: the line being sung, the line waited for
 * in a rest, and the next line under the one being sung.
 */
export const SUNG_LINE_PX = 72
const WAITING_LINE_PX = 60
const NEXT_LINE_PX = 46

const BIG_LYRICS_SUNG_PX = 82
const BIG_LYRICS_WAITING_PX = 66
const BIG_LYRICS_NEXT_PX = 52
const BIG_LYRICS_CONTEXT_PX = 38

const BIG_PITCH_SUNG_PX = 52
const BIG_PITCH_WAITING_PX = 46
const BIG_PITCH_NEXT_PX = 36

/** No lyric is drawn smaller than this at 1080 lines (REQ-TV-022). */
export const LYRIC_FLOOR_PX = 32

/** But a line before or after the sung one is, in a song without vocals: with
 * the queue beside it, it would lose its last words at the floor above. */
export const NO_LANE_PREVIEW_FLOOR_PX = 26

/** A wrapped line's rows sit this many times its size apart. */
export const LYRIC_ROW_PITCH = 1.2

/** What a frame is drawn in, one after the other. */
export type TvStagePart =
  | 'back'
  | 'title'
  | 'lane'
  | 'curve'
  | 'words'
  | 'pause'

/** What the stage keeps from frame to frame: its sprites, painted once per size. */
export interface TvStageView {
  readonly sprites: SpriteCache
  /** Told as soon as a part of the frame is drawn, for a page that times them. */
  readonly drawn?: (part: TvStagePart) => void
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
  /**
   * Custom layout for a frame size (`tvStageLayout` when omitted). `noLane`
   * for a song nobody sings in, whatever balance was chosen.
   */
  readonly layoutOf?: (size: TvStageSize, noLane: boolean) => TvStageLayout
  /** Width reserved on the right of the header for page overlays (singer/score). */
  readonly headerRightWidth?: (
    ctx: CanvasRenderingContext2D,
    layout: TvStageLayout,
  ) => number
  /** Visual lag compensation in seconds for remote-mic stages (`lane` keeps the
   * singer's live pitch dot on the now marker; `lyrics` follows TV speakers). */
  readonly stageLag?: (nowMs: number) => {
    readonly lane: number
    readonly lyrics: number
  }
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

/** How much of the title's line it may take, beside what a page puts there. */
function titleRoom(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  view: TvStageView,
): number {
  const { header, unit } = layout
  if (view.headerRightWidth === undefined) return header.w * 0.6
  const reserved = view.headerRightWidth(ctx, layout)
  return reserved > 0
    ? Math.max(header.w * 0.45, header.w - reserved - 44 * unit)
    : header.w
}

const fittedTitle = remembered(
  (
    ctx: CanvasRenderingContext2D,
    title: string,
    titleFont: string,
    room: number,
  ): string => {
    ctx.font = titleFont
    return fitText(ctx, title, room)
  },
)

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
  view: TvStageView,
): void {
  if (layout.header.h <= 0) return
  const { header, unit } = layout
  const middle = header.y + header.h / 2
  const { stills } = view.sprites
  if (titleShown > 0) {
    const alpha = ctx.globalAlpha
    const titleFont = font(600, 44 * unit)
    const room = titleRoom(ctx, layout, view)
    ctx.globalAlpha = alpha * Math.min(1, titleShown)
    drawStillText(ctx, stills, {
      slot: 'title',
      text: fittedTitle(ctx, title, titleFont, room),
      font: titleFont,
      px: 44 * unit,
      color: TV_STAGE_COLORS.title,
      align: 'left',
      x: header.x,
      y: middle,
    })
    ctx.globalAlpha = alpha
  }
  // Nothing to score, so no promise of one.
  if (layout.noLane === true) return
  const at = { align: 'right', x: header.x + header.w, y: middle } as const
  if (score === null) {
    drawStillText(ctx, stills, {
      slot: 'score',
      text: stageLine(words, 'sing'),
      font: font(500, 32 * unit),
      px: 32 * unit,
      color: TV_STAGE_COLORS.quiet,
      ...at,
    })
    return
  }
  const share = `${String(score.pct)}${stageLine(words, 'percent')}`
  drawStillText(ctx, stills, {
    slot: 'score',
    text: `${share}  ${score.grade}`,
    font: font(700, 64 * unit),
    px: 64 * unit,
    color: TV_STAGE_COLORS.sung,
    ...at,
  })
}

/** The least whole size a lyric may take on this screen (REQ-TV-022). */
export function lyricFloorPx(
  layout: TvStageLayout,
  least = LYRIC_FLOOR_PX,
): number {
  // A hair under first, so a floor that is a whole number stays itself.
  return Math.ceil(least * layout.unit - 1e-9)
}

/** Where the lyrics' lines are centred for the active layout mode. */
export function lyricSpots(layout: TvStageLayout): LyricSpots {
  const box = layout.lyrics
  if (layout.mode === 'big-lyrics') {
    return {
      prev: box.y + box.h * 0.13,
      current: box.y + box.h * 0.43,
      next: box.y + box.h * 0.72,
      after: box.y + box.h * 0.88,
    }
  }
  if (layout.mode === 'big-pitch') {
    return {
      current: box.y + box.h * 0.34,
      next: box.y + box.h * 0.84,
    }
  }
  return { current: box.y + box.h * 0.32, next: box.y + box.h * 0.78 }
}

function measureAt(ctx: CanvasRenderingContext2D, weight: number): MeasureAt {
  return (px) => {
    ctx.font = font(weight, px)
    return (text) => ctx.measureText(text).width
  }
}

/** The line being sung is bold; the line waited for and the next one less. */
const SUNG_WEIGHT = 700
const PLAIN_WEIGHT = 600

/** A line's wrap and the screen it was worked out for. */
interface KeptWrap {
  readonly layout: TvStageLayout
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
function sungLinePx(mode: TvStageLayoutMode, waiting: boolean): number {
  if (mode === 'big-lyrics') {
    return waiting ? BIG_LYRICS_WAITING_PX : BIG_LYRICS_SUNG_PX
  }
  if (mode === 'big-pitch') {
    return waiting ? BIG_PITCH_WAITING_PX : BIG_PITCH_SUNG_PX
  }
  return waiting ? WAITING_LINE_PX : SUNG_LINE_PX
}

function wrapOf(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  segment: LyricWindowSegment,
): LyricWrap {
  const kept = WRAPS.get(segment)
  if (kept?.layout === layout) return kept.wrap
  const waiting = segment.current.length === 0
  const words = waiting
    ? (segment.next ?? '').split(/\s+/u).filter((word) => word !== '')
    : segment.current
  const wrap = wrapLyricLine(
    words,
    measureAt(ctx, waiting ? PLAIN_WEIGHT : SUNG_WEIGHT),
    {
      width: layout.lyrics.w,
      largest: Math.round(sungLinePx(layout.mode, waiting) * layout.unit),
      floor: lyricFloorPx(layout),
    },
  )
  WRAPS.set(segment, { layout, wrap })
  return wrap
}

/**
 * A wrapped line's rows in view, each centred, the block centred on `y`; an
 * ellipsis ends the last row while more of the line follows.
 */
function drawWrapped(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  block: { readonly wrap: LyricWrap; readonly view: LyricRowsInView },
  at: {
    readonly y: number
    readonly paint: LyricPaint
    readonly sprites: SpriteCache
  },
): void {
  const { wrap, view } = block
  const last = view.rows.length - 1
  view.rows.forEach((row, index) => {
    const ellipsis = view.more && index === last
    const width = row.width + (ellipsis ? wrap.space + wrap.ellipsis : 0)
    const left = layout.width / 2 - width / 2
    const placed = {
      slot: `row:${String(index)}`,
      row,
      left,
      y: at.y + (index - last / 2) * wrap.px * LYRIC_ROW_PITCH,
      px: wrap.px,
      ellipsisX: ellipsis ? left + row.width + wrap.space : null,
      width,
    }
    drawLyricRow(ctx, at.sprites.stills, placed, at.paint)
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
  at: {
    readonly position: number
    readonly y: number
    readonly sprites: SpriteCache
  },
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
  const { unsung: color, sung: lit } = TV_STAGE_COLORS
  const paint = { weight: SUNG_WEIGHT, color, lit, fill }
  const view = lyricRowsInView(wrap, sweeping)
  const { y, sprites } = at
  drawWrapped(ctx, layout, { wrap, view }, { y, paint, sprites })
}

/** In a rest, the line coming next, quiet, waiting where it will be sung. */
function drawWaitingLine(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  segment: LyricWindowSegment,
  at: { readonly y: number; readonly sprites: SpriteCache },
): void {
  const unlit = (): number => 0
  const wrap = wrapOf(ctx, layout, segment)
  const paint = {
    weight: PLAIN_WEIGHT,
    color: TV_STAGE_COLORS.quiet,
    lit: null,
    fill: unlit,
  }
  const view = lyricRowsInView(wrap, unlit)
  drawWrapped(ctx, layout, { wrap, view }, { ...at, paint })
}

/** The next line as it fits: its words, their size, and how wide they are. */
interface NextLine {
  readonly text: string
  readonly px: number
  readonly width: number
}

/**
 * Fits a single preview/context line inside `room`, stopping at the floor.
 * Remembered for the three of them that big-lyrics shows.
 */
const fitSingleLine = remembered(
  (
    ctx: CanvasRenderingContext2D,
    layout: TvStageLayout,
    text: string,
    largest: number,
    room: number,
  ): NextLine => {
    ctx.font = font(PLAIN_WEIGHT, largest)
    const natural = ctx.measureText(text).width
    const fitting =
      natural > room
        ? // A font has whole sizes: the one measured, not the one asked for.
          Math.floor((Math.round(largest) * room) / natural)
        : largest
    const least = layout.noLane === true ? NO_LANE_PREVIEW_FLOOR_PX : undefined
    const px = Math.max(lyricFloorPx(layout, least), fitting)
    ctx.font = font(PLAIN_WEIGHT, px)
    const fitted = fitText(ctx, text, room)
    return { text: fitted, px, width: ctx.measureText(fitted).width }
  },
  3,
)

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
  const basePx =
    layout.mode === 'big-lyrics'
      ? BIG_LYRICS_NEXT_PX
      : layout.mode === 'big-pitch'
        ? BIG_PITCH_NEXT_PX
        : NEXT_LINE_PX
  const largest = Math.min(basePx * layout.unit, sungPx)
  return fitSingleLine(ctx, layout, segment.next, largest, room)
}

/** The line just sung before `index`, for big-lyrics context above the current line. */
function prevLineText(
  lyrics: readonly LyricWindowSegment[],
  index: number,
): string | null {
  for (let i = index - 1; i >= 0; i -= 1) {
    if (lyrics[i].current.length > 0) return lyrics[i].current.join(' ')
  }
  return null
}

/** The line after the next one: the second sung segment after `index`. */
function afterLineText(
  lyrics: readonly LyricWindowSegment[],
  index: number,
): string | null {
  let seen = 0
  for (let i = index + 1; i < lyrics.length; i += 1) {
    const seg = lyrics[i]
    if (seg.current.length === 0) continue
    seen += 1
    if (seen === 2) return seg.current.join(' ')
  }
  return null
}

function drawSingleLine(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  line: NextLine,
  at: {
    readonly slot: 'prev' | 'next' | 'after'
    readonly y: number
    readonly color: string
    readonly sprites: SpriteCache
  },
): void {
  drawStillText(ctx, at.sprites.stills, {
    slot: at.slot,
    text: line.text,
    font: font(PLAIN_WEIGHT, line.px),
    px: line.px,
    color: at.color,
    align: 'center',
    x: layout.width / 2,
    y: at.y,
  })
}

function drawLyrics(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  segment: LyricWindowSegment,
  { position, view }: WordsFrame,
  y = lyricSpots(layout).current,
): void {
  const { sprites } = view
  if (segment.current.length > 0) {
    drawSungLine(ctx, layout, segment, { position, y, sprites })
    return
  }
  // A rest or the intro: what comes next, waiting where it will be sung.
  if (segment.next !== null)
    drawWaitingLine(ctx, layout, segment, { y, sprites })
}

/** What drawing the words needs to know besides the layout. */
interface WordsFrame {
  readonly lyrics: readonly LyricWindowSegment[]
  readonly index: number
  readonly position: number
  readonly size: TvStageSize
  readonly view: TvStageView
}

const NEXT_COLORS: Record<TvStageLayoutMode, string> = {
  both: TV_STAGE_COLORS.next,
  'big-lyrics': TV_STAGE_COLORS.nextBig,
  'big-pitch': TV_STAGE_COLORS.nextPitch,
}

/** The room the lowest line has: the cheers' lights stand beside it. */
const bottomRoomOf = (layout: TvStageLayout, view: TvStageView): number =>
  layout.lyrics.w * (view.nextLineShare?.() ?? 1)

/** Big lyrics: the line being sung, the one before it and the two after. */
function drawBigLyrics(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  segment: LyricWindowSegment,
  frame: WordsFrame,
): void {
  const { lyrics, index, size, view } = frame
  const next = nextLineOf(ctx, layout, segment, layout.lyrics.w)
  const largest = BIG_LYRICS_CONTEXT_PX * layout.unit
  const fitted = (text: string | null, max: number, room: number) =>
    text === null ? null : fitSingleLine(ctx, layout, text, max, room)
  const prev = fitted(prevLineText(lyrics, index), largest, layout.lyrics.w)
  const after = fitted(
    afterLineText(lyrics, index),
    next === null ? largest : Math.min(largest, next.px),
    bottomRoomOf(layout, view),
  )
  const wrap = wrapOf(ctx, layout, segment)
  const plan = planBigLyrics(layout, lyricSpots(layout), {
    curH: wrap.rows.length > 1 ? wrap.px * (1 + LYRIC_ROW_PITCH) : wrap.px,
    prevH: prev?.px ?? 0,
    nextH: next?.px ?? 0,
    afterH: after?.px ?? 0,
  })
  const drawnAfter = plan.showAfter ? after : null
  view.behindWords?.(ctx, size, (drawnAfter ?? next)?.width ?? 0)
  const { sprites } = view
  const context = { color: TV_STAGE_COLORS.context, sprites }
  if (prev !== null && plan.showPrev)
    drawSingleLine(ctx, layout, prev, {
      slot: 'prev',
      y: plan.prevY,
      ...context,
    })
  drawLyrics(ctx, layout, segment, frame, plan.currentY)
  if (next !== null)
    drawSingleLine(ctx, layout, next, {
      slot: 'next',
      y: plan.nextY,
      color: NEXT_COLORS[layout.mode],
      sprites,
    })
  if (drawnAfter !== null)
    drawSingleLine(ctx, layout, drawnAfter, {
      slot: 'after',
      y: plan.afterY,
      ...context,
    })
}

/** The line being sung and the next one. */
function drawTwoLines(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  segment: LyricWindowSegment | undefined,
  frame: WordsFrame,
): void {
  const { size, view } = frame
  const room =
    layout.mode === 'big-lyrics' ? layout.lyrics.w : bottomRoomOf(layout, view)
  const next = nextLineOf(ctx, layout, segment, room)
  view.behindWords?.(ctx, size, next?.width ?? 0)
  if (segment !== undefined) drawLyrics(ctx, layout, segment, frame)
  if (next !== null)
    drawSingleLine(ctx, layout, next, {
      slot: 'next',
      y: lyricSpots(layout).next,
      color: NEXT_COLORS[layout.mode],
      sprites: view.sprites,
    })
}

const usualLayout = remembered(
  (width: number, height: number, noLane: boolean) =>
    tvStageLayout(width, height, { noLane }),
)

/** One frame of the stage, at `nowMs` on the wall clock. */
export function drawTvStage(
  ctx: CanvasRenderingContext2D,
  state: TvStageState,
  nowMs: number,
  size: TvStageSize,
  view: TvStageView,
): void {
  const song = state.song
  const noLane = hasNoVocals(song)
  const layout =
    view.layoutOf?.(size, noLane) ??
    usualLayout(size.width, size.height, noLane)
  view.sprites.screen(size.width, size.height, layout.unit)
  const background = layout.ground ?? TV_STAGE_COLORS.background
  if (
    song === null ||
    !drawStageBackdrop(ctx, layout, view.sprites, background)
  ) {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, size.width, size.height)
  }
  view.drawn?.('back')
  if (song === null) {
    drawIdle(ctx, layout, state.words)
    return
  }
  const position = tvStagePosition(state, nowMs)
  const lag = view.stageLag?.(nowMs)
  const lanePosition =
    lag !== undefined && lag.lane > 0
      ? Math.max(0, position - lag.lane)
      : position
  const lyricPosition =
    lag !== undefined && lag.lyrics > 0
      ? Math.max(0, position - lag.lyrics)
      : position
  const paused = pauseScreenOf(state, nowMs)?.shown ?? 0
  const { lyrics } = song
  // Neither notes nor words: the song's name has the screen, once.
  const nameAlone = noLane && lyrics.length === 0
  drawHeader(ctx, layout, song.title, state, nameAlone ? 0 : 1 - paused, view)
  view.drawn?.('title')
  if (!noLane) {
    const quiet = silentFor(state, position)
    const at = { position: lanePosition, silentFor: quiet }
    drawLane(ctx, layout, state, at, view.sprites, view.drawn)
  } else if (!nameAlone) drawNoVocals(ctx, layout, state.words)
  view.drawn?.('lane')
  const index = segmentAt(lyrics, lyricPosition)
  const segment = lyrics[index] as LyricWindowSegment | undefined
  const frame = { lyrics, index, position: lyricPosition, size, view }
  const isSung = segment !== undefined && segment.current.length > 0
  if (nameAlone) drawNameAlone(ctx, layout, song.title, state.words, 1 - paused)
  if (layout.mode === 'big-lyrics' && isSung)
    drawBigLyrics(ctx, layout, segment, frame)
  else drawTwoLines(ctx, layout, segment, frame)
  view.drawn?.('words')
  drawPauseScreen(ctx, layout, state, { nowMs, sprites: view.sprites })
  view.drawn?.('pause')
}
