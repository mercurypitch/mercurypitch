// ============================================================
// Party TV video lyrics fit — canvas measurement, wrapping and pagination
// ============================================================
//
// Measures lyrics with the page's typeface on an offscreen canvas so wide
// scripts and long lines fit whole inside the TV panel without clipping.

import type { VideoLyricsPlace } from '../src/video-lyrics'
import type { VideoLyricsWindow } from './video-lyrics-api'

export type TextMeasurer = (
  text: string,
  fontPx: number,
  weight: number,
) => number

export interface FittedTimedView {
  readonly prev: string
  readonly current: string
  readonly next: string
  readonly after: string
  readonly curPx: number
  readonly subPx: number
  readonly ctxPx: number
}

/** The line being sung stays this much above the smallest size, and with it
 * above the next one, as long as both are there. */
const KEEPS_NEXT = 1.2

let measureCtx: CanvasRenderingContext2D | null = null

export const pageFontFamily = (): string => {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    typeof window.getComputedStyle !== 'function'
  ) {
    return 'sans-serif'
  }
  const el = document.getElementById('vl-body') ?? document.body
  return window.getComputedStyle(el).fontFamily || 'sans-serif'
}

export function createCanvasMeasurer(fontFamily: string): TextMeasurer {
  if (measureCtx === null && typeof document !== 'undefined') {
    const c = document.createElement('canvas')
    measureCtx = typeof c.getContext === 'function' ? c.getContext('2d') : null
  }
  const ctx = measureCtx
  if (ctx === null) return (text, px) => text.length * px * 0.65
  let last = ''
  return (text, px, weight) => {
    const font = `${weight} ${px}px ${fontFamily}`
    if (font !== last) ctx.font = last = font
    return ctx.measureText(text).width
  }
}

function breakWord(
  state: { rows: number; line: string },
  word: string,
  limit: number,
  width: (s: string) => number,
): void {
  if (state.line !== '') {
    state.rows += 1
    state.line = ''
  }
  for (let j = 0; j < word.length; j += 1) {
    const ch = word.charAt(j)
    if (state.line !== '' && width(state.line + ch) > limit) {
      state.rows += 1
      state.line = ch
    } else state.line += ch
  }
}

function placeWord(
  state: { rows: number; line: string },
  word: string,
  limit: number,
  width: (s: string) => number,
): void {
  if (width(word) > limit) return breakWord(state, word, limit, width)
  const next = state.line === '' ? word : `${state.line} ${word}`
  if (state.line === '' || width(next) <= limit) state.line = next
  else {
    state.rows += 1
    state.line = word
  }
}

export function wrappedRows(
  text: string,
  maxWidth: number,
  fontPx: number,
  weight: number,
  measure: TextMeasurer,
): number {
  const trimmed = text.trim()
  if (trimmed === '') return 0
  const limit = Math.max(fontPx, maxWidth * 0.96)
  const width = (s: string) => measure(s, fontPx, weight)
  if (width(trimmed) <= limit) return 1
  const state = { rows: 1, line: '' }
  for (const word of trimmed.split(/\s+/)) placeWord(state, word, limit, width)
  return state.rows
}

/** Splits untimed plain lyrics into whole-line pages measured with the page face. */
export function paginatePlainLines(
  lines: readonly string[],
  innerW: number,
  innerH: number,
  fontPx: number,
  measure: TextMeasurer = createCanvasMeasurer(pageFontFamily()),
): string[][] {
  if (lines.length === 0) return []
  const rowH = Math.ceil(fontPx * 1.3)
  const gap = Math.ceil(fontPx * 0.42)
  const maxH = Math.max(rowH, innerH)
  const pages: string[][] = []
  let page: string[] = []
  let usedH = 0
  for (const line of lines) {
    const lineH =
      Math.max(1, wrappedRows(line, innerW, fontPx, 500, measure)) * rowH
    const needed = page.length === 0 ? lineH : usedH + gap + lineH
    if (page.length > 0 && needed > maxH) {
      pages.push(page)
      page = [line]
      usedH = lineH
    } else {
      page.push(line)
      usedH = needed
    }
  }
  if (page.length > 0) pages.push(page)
  return pages
}

/** Shrinks plain font size down to floor if any single line exceeds innerH. */
export function fitPlainPages(
  lines: readonly string[],
  innerW: number,
  innerH: number,
  plainPx: number,
  floorPx: number,
  measure: TextMeasurer,
): { px: number; pages: string[][] } {
  let px = plainPx
  const fits = (l: string) =>
    Math.max(1, wrappedRows(l, innerW, px, 500, measure)) *
      Math.ceil(px * 1.3) <=
    innerH
  while (px > floorPx && !lines.every(fits)) px -= 1
  return { px, pages: paginatePlainLines(lines, innerW, innerH, px, measure) }
}

/** Fits timed lines without clipping. The lines round the two that matter go
 * first; then the line being sung gets smaller, because what comes next is
 * worth more to a singer than bigger letters; only then does the next line go. */
export function fitTimedWindow(
  win: VideoLyricsWindow,
  place: VideoLyricsPlace,
  innerW: number,
  innerH: number,
  sizes: { curPx: number; subPx: number; ctxPx: number; floorPx: number },
  measure: TextMeasurer = createCanvasMeasurer(pageFontFamily()),
): FittedTimedView {
  const v = {
    prev: place === 'side' ? win.prev : '',
    current: win.current,
    next: win.next,
    after: place === 'side' ? win.after : '',
    curPx: sizes.curPx,
    subPx: sizes.subPx,
    ctxPx: sizes.ctxPx,
  }
  const slot = (t: string, px: number, w: number, lh: number, gap: number) =>
    t === ''
      ? 0
      : wrappedRows(t, innerW, px, w, measure) * Math.ceil(px * lh) +
        Math.ceil(px * gap)
  const fits = () =>
    slot(v.prev, v.ctxPx, 500, 1.22, 0.35) +
      (v.current === ''
        ? Math.ceil(v.curPx * 0.35)
        : slot(v.current, v.curPx, 700, 1.18, 0)) +
      slot(v.next, v.subPx, 600, 1.22, 0.38) +
      slot(v.after, v.ctxPx, 500, 1.22, 0.32) <=
    innerH
  if (!fits()) v.after = ''
  if (!fits()) v.prev = ''
  if (v.current === '') {
    while (!fits() && v.subPx > sizes.floorPx) v.subPx -= 1
    return v
  }
  while (!fits() && v.curPx > sizes.floorPx * KEEPS_NEXT) {
    v.curPx -= 1
    v.subPx = Math.max(sizes.floorPx, Math.min(v.subPx, v.curPx - 4))
  }
  if (fits()) return v
  v.next = ''
  v.curPx = sizes.curPx
  while (!fits() && v.curPx > sizes.floorPx) v.curPx -= 1
  return v
}

/** Plain-text page index in step with song duration. */
export function plainPageIndex(
  pageCount: number,
  songTimeSec: number,
  durationSec: number,
): number {
  if (pageCount <= 1 || !(durationSec > 0) || !Number.isFinite(songTimeSec))
    return 0
  const ratio = Math.max(
    0,
    Math.min(0.9999, (songTimeSec - durationSec * 0.06) / (durationSec * 0.88)),
  )
  return Math.floor(ratio * pageCount)
}
