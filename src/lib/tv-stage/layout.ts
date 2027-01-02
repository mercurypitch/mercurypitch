// ============================================================
// TV stage layout — where everything goes on a screen of a given size
// ============================================================
//
// Laid out for a 16:9 screen and kept inside a 5% margin on every side,
// because a TV may crop its edges (Google's TV app quality guidelines ask
// for the same overscan margin, REQ-TV-020): the title and the score along
// the top, the pitch lane across the middle, the lyrics below it. Type and
// strokes are sized from the screen's height, in units of 1080 lines, so a
// line reads the same from the sofa at any resolution.
//
// Tests: src/lib/tv-stage/renderer.test.ts.

export type TvStageLayoutMode = 'both' | 'big-lyrics' | 'big-pitch'

export interface TvStageLayoutOptions {
  /** Which balance of pitch lane and lyrics to show. Default `'both'`. */
  readonly mode?: TvStageLayoutMode
  /** Outer margin as a share of width and height. Default `0.05` (5% TV overscan). */
  readonly inset?: number
  /** Omits the top title header when the host page already shows it beside the stage. */
  readonly hideHeader?: boolean
  /** Explicit type/stroke unit override (only for the party page when needed). */
  readonly unit?: number
  /**
   * A song nobody sings in: the pitch lane shrinks to a strip for the line
   * that says so, and the lyrics take its place, as large as in big-lyrics.
   */
  readonly noLane?: boolean
  /** The page's own ground, as a CSS color. The lane stands on it as a light
   * then, and not as a pane of glass (open-lane.ts). */
  readonly ground?: string
}

export interface TvStageBox {
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
}

export interface TvStageLayout {
  readonly width: number
  readonly height: number
  readonly mode: TvStageLayoutMode
  /** Everything drawn stays inside this box: 5% in from every edge by default. */
  readonly safe: TvStageBox
  readonly header: TvStageBox
  readonly lane: TvStageBox
  readonly lyrics: TvStageBox
  /** One unit of type: the screen's height over 1080 by default, so 1 at 1080p. */
  readonly unit: number
  /** `lane` is a strip for one line, with no notes in it. */
  readonly noLane?: true
  /** The page's ground, where the lane is open (TvStageLayoutOptions). */
  readonly ground?: string
}

export interface TvStageSize {
  readonly width: number
  readonly height: number
}

const MODE_SHARES: Record<
  TvStageLayoutMode,
  {
    readonly header: number
    readonly gap1: number
    readonly lane: number
    readonly gap2: number
  }
> = {
  both: { header: 0.12, gap1: 0.03, lane: 0.5, gap2: 0.05 },
  'big-lyrics': { header: 0.1, gap1: 0.025, lane: 0.23, gap2: 0.035 },
  'big-pitch': { header: 0.1, gap1: 0.025, lane: 0.64, gap2: 0.03 },
}

const NO_HEADER_SHARES: Record<
  TvStageLayoutMode,
  { readonly lane: number; readonly gap2: number }
> = {
  both: { lane: 0.56, gap2: 0.045 },
  'big-lyrics': { lane: 0.28, gap2: 0.035 },
  'big-pitch': { lane: 0.68, gap2: 0.035 },
}

/** The strip where the lane would be, in units: the microphone's sign fits. */
const STRIP_UNITS = 70

/** The same screen with the lane down to a strip, and the lyrics up under it. */
function withoutLane(layout: TvStageLayout): TvStageLayout {
  const { safe, lane, lyrics } = layout
  const strip = Math.min(lane.h, STRIP_UNITS * layout.unit)
  const top = lyrics.y - (lane.h - strip)
  return {
    ...layout,
    lane: { ...lane, h: strip },
    lyrics: { ...lyrics, y: top, h: safe.y + safe.h - top },
    noLane: true,
  }
}

/** Where everything goes on a screen of this size. */
export function tvStageLayout(
  width: number,
  height: number,
  options?: TvStageLayoutOptions,
): TvStageLayout {
  if (options?.noLane === true) {
    return withoutLane(
      tvStageLayout(width, height, {
        ...options,
        mode: 'big-lyrics',
        noLane: false,
      }),
    )
  }
  const mode = options?.mode ?? 'both'
  const inset = options?.inset ?? 0.05
  const hideHeader = options?.hideHeader === true
  const safe = {
    x: width * inset,
    y: height * inset,
    w: width * (1 - inset * 2),
    h: height * (1 - inset * 2),
  }
  const unit = options?.unit ?? height / 1080
  const ground = options?.ground
  const screen = {
    ...{ width, height, mode, safe, unit },
    ...(ground !== undefined && { ground }),
  }
  if (hideHeader) {
    const shares = NO_HEADER_SHARES[mode]
    const header = { x: safe.x, y: safe.y, w: safe.w, h: 0 }
    const lane = { x: safe.x, y: safe.y, w: safe.w, h: safe.h * shares.lane }
    const lyricsTop = lane.y + lane.h + safe.h * shares.gap2
    const lyrics = {
      x: safe.x,
      y: lyricsTop,
      w: safe.w,
      h: safe.y + safe.h - lyricsTop,
    }
    return { ...screen, header, lane, lyrics }
  }
  const shares = MODE_SHARES[mode]
  const header = { x: safe.x, y: safe.y, w: safe.w, h: safe.h * shares.header }
  const laneTop = header.y + header.h + safe.h * shares.gap1
  const lane = { x: safe.x, y: laneTop, w: safe.w, h: safe.h * shares.lane }
  const lyricsTop = lane.y + lane.h + safe.h * shares.gap2
  const lyrics = {
    x: safe.x,
    y: lyricsTop,
    w: safe.w,
    h: safe.y + safe.h - lyricsTop,
  }
  return { ...screen, header, lane, lyrics }
}

const DEVICE_FACE = '-apple-system, "SF Pro Display", system-ui, sans-serif'
let face = DEVICE_FACE

/**
 * The typeface the stage is written in: a list of families, as in CSS. The
 * device's own unless a page sets one, and a page sets one it has already
 * loaded, because lines are measured once per screen size. Null goes back to
 * the device's.
 */
export function setStageFace(families: string | null): void {
  face = families ?? DEVICE_FACE
}

/** A canvas font of the stage's face, at `px` pixels. */
export const stageFont = (weight: number, px: number): string =>
  `${String(weight)} ${String(Math.round(px))}px ${face}`

/** `text`, cut short with an ellipsis to fit `maxWidth` in the current font. */
export function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  let cut = text
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) {
    cut = cut.slice(0, -1)
  }
  return `${cut.trimEnd()}…`
}
