// ============================================================
// One song: Karaoke Night, the melody as words on a stage
// ============================================================
//
// Each note is the line under its word. The words light up as they are sung,
// and turn from the singer's color to the visitor's as the singer goes quiet.

import { clamp, DISPLAY_FONT, easeInOut, mix, setFont, TONES, } from '../canvas-ink'
import type { Layout, Lyrics } from '../geometry'
import { BAR_SEC, NOTES, until, wrap } from '../song'
import type { Drawing, Moment, Scene } from './scene'

/** Where each word stands in its line, measured once for a layout. */
interface Words {
  size: number
  row: number
  at: ReadonlyArray<{ x: number; w: number; comma: number }>
}

const measured = new WeakMap<Layout, Words>()

/** The widest line of the song: it decides how large the words can be. */
const WIDEST = 'Oh, oh, oh, ohh, oh'

function measure(ctx: CanvasRenderingContext2D, layout: Layout): Words {
  const known = measured.get(layout)
  if (known !== undefined) return known
  const g: Lyrics = layout.lyrics
  ctx.save()
  ctx.font = `800 ${g.size}px ${DISPLAY_FONT}`
  const fit = Math.min(1, g.maxW / ctx.measureText(WIDEST).width)
  const size = g.size * fit
  ctx.font = `800 ${size}px ${DISPLAY_FONT}`
  const space = ctx.measureText(' ').width
  let x = 0
  let bar = -1
  const at = NOTES.map((note) => {
    if (note.bar !== bar) {
      bar = note.bar
      x = 0
    }
    const w = ctx.measureText(note.word).width
    const word = { x, w, comma: note.word.endsWith(',') ? size * 0.24 : 0 }
    x += w + space
    return word
  })
  ctx.restore()
  const words = { size, row: g.row * Math.max(fit, 0.86), at }
  measured.set(layout, words)
  return words
}

/** Any canvas will do to measure with; `place` is asked without one. */
let ruler: CanvasRenderingContext2D | null = null

function wordsOf(layout: Layout): Words | null {
  const known = measured.get(layout)
  if (known !== undefined) return known
  ruler ??= document.createElement('canvas').getContext('2d')
  return ruler === null ? null : measure(ruler, layout)
}

/** Which line is on top, sliding on to the next at the end of a bar. */
function topRow(at: Moment): number {
  const bars = at.now / BAR_SEC
  const bar = Math.floor(bars)
  return at.still ? bar : bar + easeInOut(clamp((bars - bar - 0.84) / 0.16))
}

/** How much of a line shows, by how far from the top it is. */
const rowShows = (row: number, rows: number): number =>
  row < 0 ? clamp(1 + row * 1.4) : clamp(rows - row)

const rowOf = (bar: number, at: Moment): number =>
  wrap(bar - topRow(at) + 0.999, 8) - 0.999

export const karaoke: Scene = {
  place(note, at, layout, look) {
    const g = layout.lyrics
    const words = wordsOf(layout)
    const row = rowOf(note.bar, at)
    const shows = rowShows(row, g.rows)
    const left = until(note.at, at.now)
    const sounding = left <= 0 && left + note.length > 0
    look.turn = 0
    look.tone = TONES.gold
    look.text = ''
    look.textAlpha = 0
    look.radius = 3
    look.glow = sounding ? 0.8 : 0
    if (words === null) {
      look.alpha = 0
      return
    }
    const word = words.at[note.index]
    look.w = word.w - word.comma
    look.x = g.x + word.x + look.w / 2
    look.y = g.y + row * words.row + words.size * 0.32
    look.h = Math.max(3, words.size * 0.11)
    look.alpha = shows * underline(sounding, row, left)
  },

  under(d) {
    drawLyrics(d, measure(d.ctx, d.layout))
  },
}

/** A line is strong under the word being sung and faint under the rest. */
function underline(sounding: boolean, row: number, left: number): number {
  if (sounding) return 1
  if (row >= 0.5) return 0.16
  return left > 0 ? 0.34 : 0
}

function drawLyrics(d: Drawing, words: Words): void {
  const { ctx } = d
  const g = d.layout.lyrics
  const yours = 1 - d.play.singer
  const color = `rgb(255, ${Math.round(mix(190, 226, yours))}, ${Math.round(mix(140, 160, yours))})`
  ctx.save()
  setFont(ctx, 800, words.size)
  for (const note of NOTES) {
    const row = rowOf(note.bar, d)
    const shows = rowShows(row, g.rows)
    if (shows <= 0.02) continue
    const word = words.at[note.index]
    const x = g.x + word.x
    const y = g.y + row * words.row
    const left = until(note.at, d.now)
    const sung = clamp(-left / Math.min(0.35, note.length))
    ctx.globalAlpha = d.alpha * shows * (sung > 0 ? 1 : 0.5 + yours * 0.28)
    ctx.fillStyle = '#fff'
    ctx.fillText(note.word, x, y)
    if (sung <= 0) continue
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - 2, y - words.size, (word.w + 4) * sung, words.size * 1.5)
    ctx.clip()
    ctx.globalAlpha = d.alpha * shows
    ctx.fillStyle = color
    ctx.fillText(note.word, x, y)
    ctx.restore()
  }
  ctx.restore()
  ctx.globalAlpha = 1
}
