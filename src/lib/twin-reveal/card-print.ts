// ============================================================
// Card print — what stands on the two sides of the card
// ============================================================
//
// Drawn once with a 2D canvas, before the reveal plays. A side is four
// sheets: the ink (colours and plain words), and three that only say where:
// the gold, when each part of it lights up, and the engraving. `packMask`
// puts those three into the red, green and blue of one picture for the
// shader; the flat end picture (flat-card.ts) fills the gold itself.
//
// Words arrive ready to print, in the reader's language. A long one shrinks
// to its place; none is cut.

import type { NoteSpan } from './card-keys'
import { bandLabelY, CARD_NOTES, isWhiteKey, KEYS_BOTTOM, KEYS_HIGH, KEYS_LOW, LINE_LEFT, LINE_PEAK, LINE_RIGHT, linePitch, lineReaches, noteY, SHEET_HEIGHT as H, SHEET_WIDTH as W, WHITE_KEY_HEIGHT, WHITE_KEYS, } from './card-keys'
import { clamp, mix } from './reveal-clock'

/** A part of a printed line; the gold one is the figure to read first. */
export interface CardPhrase {
  readonly text: string
  readonly gold: boolean
}

export interface CardWords {
  /** The voice type, large on the range side: "Soprano". */
  readonly type: string
  /** How wide the range is, under it. */
  readonly span: string
  /** Beside the two ends of the range: "lowest", "highest". */
  readonly lowest: string
  readonly highest: string
  /** The two ends as notes: "G3", "C6". */
  readonly lowNote: string
  readonly highNote: string
  /** Above the twin's name: "Your voice twin". */
  readonly twinTitle: string
  readonly twinName: string
  /** Beside the violet bar: whose notes those are. */
  readonly bandName: string
  /** The line under the name: "28 notes" in gold, "in common" plain. */
  readonly common: readonly CardPhrase[]
}

/** Everything the card says. */
export interface RevealCard {
  /** The singer's own notes, in gold. */
  readonly range: NoteSpan
  /** The notes they are compared with, in violet. */
  readonly band: NoteSpan
  readonly words: CardWords
}

/** The font the card is printed in. Its `materials` have to bring it. */
export const CARD_FONT = "'Inter Variable', Inter, sans-serif"
const font = (weight: number, size: number): string =>
  `${weight} ${size}px ${CARD_FONT}`

type Ctx = CanvasRenderingContext2D

export interface Sheet {
  readonly canvas: HTMLCanvasElement
  readonly ctx: Ctx
}

export interface PrintedSide {
  readonly ink: Sheet
  readonly gold: Sheet
  readonly when: Sheet
  readonly engraving: Sheet
}

/** A blank sheet. Throws where the browser has no 2D canvas to give. */
export function blankSheet(width = W, height = H): Sheet {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx === null) throw new Error('No 2D canvas to print on')
  return { canvas, ctx }
}

/**
 * Gives a sheet's memory back at once (6.5 MB each). Left to itself, Safari
 * keeps a dropped canvas until it next collects garbage.
 */
export function shred(...sheets: readonly Sheet[]): void {
  for (const { canvas } of sheets) {
    canvas.width = 0
    canvas.height = 0
  }
}

const blankSide = (): PrintedSide => ({
  ink: blankSheet(),
  gold: blankSheet(),
  when: blankSheet(),
  engraving: blankSheet(),
})

export const shredSide = (side: PrintedSide): void =>
  shred(side.ink, side.gold, side.when, side.engraving)

/** The moment a part lights up, as a shade of green. */
const moment = (p: number): string =>
  `rgb(0,${Math.round(clamp(p, 0, 1) * 250)},0)`

/** The largest size at or under `size` that fits `max`, in steps of 2. */
function fitFont(
  ctx: Ctx,
  text: string,
  weight: number,
  size: number,
  max: number,
): void {
  let s = size
  do {
    ctx.font = font(weight, s)
    s -= 2
  } while (ctx.measureText(text).width > max && s > 20)
}

/**
 * The piano: every key in the ink, the singer's own in gold. Black keys are
 * cut out of the white ones beside them, in the gold as well.
 */
function printKeys(
  side: PrintedSide,
  range: NoteSpan,
  x: number,
  width: number,
  lightsAt: (midi: number) => number,
): void {
  const ink = side.ink.ctx
  const gold = side.gold.ctx
  const when = side.when.ctx
  const h = WHITE_KEY_HEIGHT
  const sung = (m: number): boolean => m >= range.low && m <= range.high
  for (const m of WHITE_KEYS) {
    const y = noteY(m) - h / 2
    ink.fillStyle = 'rgba(150,160,230,.13)'
    ink.fillRect(x, y + 1.5, width, h - 3)
    if (!sung(m)) continue
    gold.fillStyle = 'rgba(255,255,255,.95)'
    gold.fillRect(x, y + 2, width, h - 4)
    when.fillStyle = moment(lightsAt(m))
    when.fillRect(x - 4, y - 1, width + 8, h + 2)
  }
  const blackWidth = width * 0.6
  const blackHeight = h * 0.62
  for (const m of CARD_NOTES) {
    if (isWhiteKey(m)) continue
    const y = noteY(m)
    ink.fillStyle = '#070615'
    ink.fillRect(x, y - blackHeight / 2, blackWidth, blackHeight)
    gold.clearRect(x, y - blackHeight / 2 - 2, blackWidth + 3, blackHeight + 4)
    if (!sung(m)) continue
    gold.fillStyle = 'rgba(255,255,255,.62)'
    gold.fillRect(x, y - blackHeight / 2 + 1.5, blackWidth - 2, blackHeight - 3)
    when.fillStyle = moment(lightsAt(m))
    when.fillRect(x - 4, y - blackHeight / 2, blackWidth + 4, blackHeight)
  }
}

const octaveName = (midi: number): string => `C${Math.floor(midi / 12) - 1}`

/** The card's back: the keys, the golden line, and the voice type. */
export function printRangeSide(card: RevealCard): PrintedSide {
  const { range, words } = card
  const side = blankSide()
  const ink = side.ink.ctx
  const gold = side.gold.ctx
  const when = side.when.ctx
  const engraving = side.engraving.ctx
  const topY = noteY(range.high)
  const bottomY = noteY(range.low)

  const lacquer = ink.createLinearGradient(0, 0, W * 0.5, H)
  lacquer.addColorStop(0, '#1b1a4a')
  lacquer.addColorStop(0.5, '#141238')
  lacquer.addColorStop(1, '#0c0a22')
  ink.fillStyle = lacquer
  ink.fillRect(0, 0, W, H)
  const glow = ink.createRadialGradient(
    W * LINE_PEAK,
    topY + 60,
    20,
    W * LINE_PEAK,
    topY + 60,
    760,
  )
  glow.addColorStop(0, 'rgba(120,110,255,.30)')
  glow.addColorStop(1, 'rgba(120,110,255,0)')
  ink.fillStyle = glow
  ink.fillRect(0, 0, W, H)

  printKeys(side, range, 56, 112, (m) => lineReaches(range, m))

  // Octave lines, so a high and a low voice can be compared.
  for (let m = KEYS_LOW; m <= KEYS_HIGH; m += 12) {
    const y = noteY(m)
    engraving.strokeStyle = 'rgba(255,255,255,.5)'
    engraving.lineWidth = 2
    engraving.beginPath()
    engraving.moveTo(182, y)
    engraving.lineTo(W - 56, y)
    engraving.stroke()
    ink.font = font(500, 34)
    ink.fillStyle = 'rgba(203,196,230,.72)'
    ink.textAlign = 'right'
    ink.textBaseline = 'alphabetic'
    ink.fillText(octaveName(m), W - 58, y - 10)
  }

  const line: { x: number; y: number; u: number }[] = []
  for (let i = 0; i <= 720; i++) {
    const u = i / 720
    line.push({
      x: mix(LINE_LEFT, LINE_RIGHT, u),
      y: noteY(linePitch(range, u)),
      u,
    })
  }

  // The engraving: the same line again and again, like rings in water.
  engraving.lineCap = 'round'
  engraving.lineJoin = 'round'
  for (let e = 1; e <= 34; e++) {
    engraving.strokeStyle = `rgba(255,255,255,${0.5 * Math.pow(0.94, e)})`
    engraving.lineWidth = 2
    engraving.beginPath()
    line.forEach((p, i) => {
      const risen = (bottomY - p.y) / Math.max(1, bottomY - topY)
      const y =
        bottomY + (p.y - bottomY) * (1 + e * 0.075) + e * 13 - e * 26 * risen
      if (i === 0) engraving.moveTo(p.x, y)
      else engraving.lineTo(p.x, y)
    })
    engraving.stroke()
  }
  engraving.save()
  engraving.globalCompositeOperation = 'destination-out'
  engraving.fillRect(0, 0, 176, H)
  engraving.fillRect(0, KEYS_BOTTOM + 34, W, H)
  engraving.restore()

  // From the line's highest note across to its key.
  const peakX = mix(LINE_LEFT, LINE_RIGHT, LINE_PEAK + 0.01)
  gold.strokeStyle = 'rgba(255,255,255,.55)'
  gold.lineWidth = 3
  gold.setLineDash([3, 13])
  gold.lineCap = 'round'
  gold.beginPath()
  gold.moveTo(182, topY)
  gold.lineTo(peakX - 24, topY)
  gold.stroke()
  gold.setLineDash([])
  when.fillStyle = moment(LINE_PEAK - 0.02)
  when.fillRect(176, topY - 8, peakX - 24 - 176, 16)

  // The golden line itself, and when it passes each place.
  gold.lineCap = 'round'
  gold.lineJoin = 'round'
  gold.strokeStyle = '#fff'
  gold.lineWidth = 13
  gold.beginPath()
  line.forEach((p, i) => {
    if (i === 0) gold.moveTo(p.x, p.y)
    else gold.lineTo(p.x, p.y)
  })
  gold.stroke()
  when.lineCap = 'round'
  when.lineWidth = 44
  for (let i = 0; i < line.length - 1; i++) {
    when.strokeStyle = moment(Math.max(0.012, line[i].u))
    when.beginPath()
    when.moveTo(line[i].x, line[i].y)
    when.lineTo(line[i + 1].x, line[i + 1].y)
    when.stroke()
  }

  const bead = (x: number, y: number, p: number): void => {
    gold.fillStyle = '#fff'
    gold.beginPath()
    gold.arc(x, y, 19, 0, 7)
    gold.fill()
    when.fillStyle = moment(p)
    when.beginPath()
    when.arc(x, y, 30, 0, 7)
    when.fill()
  }
  bead(LINE_LEFT, bottomY, 0.012)
  bead(peakX, topY, LINE_PEAK)

  // Both ends by name: the note large, "lowest" or "highest" beside it.
  const WORD_GAP = 18
  const endWidth = (note: string, word: string): [number, number] => {
    gold.font = font(750, 92)
    const noteWidth = gold.measureText(note).width
    gold.font = font(600, 42)
    return [noteWidth, gold.measureText(word).width]
  }
  const endLabel = (
    note: string,
    word: string,
    x: number,
    y: number,
    p: number,
  ): void => {
    const [noteWidth, wordWidth] = endWidth(note, word)
    gold.textAlign = 'left'
    gold.textBaseline = 'alphabetic'
    gold.font = font(750, 92)
    gold.fillStyle = '#fff'
    gold.fillText(note, x, y)
    gold.font = font(600, 42)
    gold.fillStyle = 'rgba(255,255,255,.86)'
    gold.fillText(word, x + noteWidth + WORD_GAP, y)
    when.fillStyle = moment(p)
    when.fillRect(x - 20, y - 90, noteWidth + wordWidth + 70, 120)
  }
  const lowFits = bottomY + 118 < KEYS_BOTTOM + 40
  endLabel(
    words.lowNote,
    words.lowest,
    LINE_LEFT - 14,
    bottomY + (lowFits ? 112 : 104),
    0.05,
  )
  const [noteWidth, wordWidth] = endWidth(words.highNote, words.highest)
  const highWidth = noteWidth + wordWidth + WORD_GAP
  endLabel(
    words.highNote,
    words.highest,
    clamp(peakX - highWidth / 2, 200, W - 60 - highWidth),
    topY - 54,
    LINE_PEAK + 0.02,
  )

  ink.textAlign = 'left'
  ink.fillStyle = '#f4f0ff'
  fitFont(ink, words.type, 750, 104, W - 112)
  ink.fillText(words.type, 56, 1450)
  ink.fillStyle = '#cbc4e6'
  fitFont(ink, words.span, 500, 50, W - 116)
  ink.fillText(words.span, 58, 1524)
  return side
}

function roundedBar(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const r = Math.min(w, h) / 2
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** The twin's side, without the painting: its ink is see-through. */
export function printTwinSide(card: RevealCard): PrintedSide {
  const { range, band, words } = card
  const side = blankSide()
  const ink = side.ink.ctx
  const gold = side.gold.ctx
  const when = side.when.ctx

  // Night at the foot for the name, and at the left edge for the keys.
  const foot = ink.createLinearGradient(0, 900, 0, H)
  foot.addColorStop(0, 'rgba(9,7,20,0)')
  foot.addColorStop(0.52, 'rgba(9,7,20,.84)')
  foot.addColorStop(1, 'rgba(9,7,20,.97)')
  ink.fillStyle = foot
  ink.fillRect(0, 0, W, H)
  const edge = ink.createLinearGradient(0, 0, 330, 0)
  edge.addColorStop(0, 'rgba(9,7,20,.82)')
  edge.addColorStop(0.5, 'rgba(9,7,20,.5)')
  edge.addColorStop(1, 'rgba(9,7,20,0)')
  ink.fillStyle = edge
  ink.fillRect(0, 0, W, H)

  const width = Math.max(1, range.high - range.low)
  printKeys(side, range, 56, 76, (m) => 0.04 + (0.3 * (m - range.low)) / width)

  // The compared notes beside the singer's own, in violet.
  const barTop = noteY(band.high) - WHITE_KEY_HEIGHT / 2
  const barBottom = noteY(band.low) + WHITE_KEY_HEIGHT / 2
  ink.fillStyle = '#c08fff'
  roundedBar(ink, 146, barTop, 12, barBottom - barTop)
  ink.fill()

  // A dark halo under every label, so it reads over any painting.
  const halo = (text: string, f: string, x: number, y: number): void => {
    ink.save()
    ink.font = f
    ink.textAlign = 'left'
    ink.shadowColor = 'rgba(9,7,20,.95)'
    ink.fillStyle = 'rgba(9,7,20,.9)'
    for (const blur of [30, 18, 8]) {
      ink.shadowBlur = blur
      ink.fillText(text, x, y)
    }
    ink.restore()
  }
  const goldNote = (text: string, y: number, p: number): void => {
    const f = font(700, 52)
    halo(text, f, 182, y)
    gold.textAlign = 'left'
    gold.textBaseline = 'alphabetic'
    gold.font = f
    gold.fillStyle = 'rgba(255,255,255,1)'
    gold.fillText(text, 182, y)
    when.fillStyle = moment(p)
    when.fillRect(172, y - 52, gold.measureText(text).width + 20, 52 * 1.3)
  }
  goldNote(words.highNote, noteY(range.high) + 18, 0.3)
  goldNote(words.lowNote, noteY(range.low) + 18, 0.04)

  // A long name ("Mezzo-soprano") stays out of the face beside it.
  const labelY = bandLabelY(range, band)
  fitFont(ink, words.bandName, 650, 46, 240)
  const labelFont = ink.font
  halo(words.bandName, labelFont, 182, labelY)
  ink.font = labelFont
  ink.fillStyle = '#dcc4ff'
  ink.textAlign = 'left'
  ink.fillText(words.bandName, 182, labelY)

  ink.fillStyle = '#ddd7f2'
  fitFont(ink, words.twinTitle, 550, 44, W - 112)
  ink.fillText(words.twinTitle, 56, 1398)
  ink.fillStyle = '#ffffff'
  fitFont(ink, words.twinName, 780, 112, W - 112)
  ink.fillText(words.twinName, 52, 1494)
  printPhrases(ink, words.common, 56, 1558, W - 112)
  return side
}

/** One line of phrases, the gold one heavier, as large as its place allows. */
function printPhrases(
  ctx: Ctx,
  phrases: readonly CardPhrase[],
  left: number,
  y: number,
  max: number,
): void {
  const face = (p: CardPhrase, size: number): string =>
    font(p.gold ? 650 : 500, size)
  const widthAt = (size: number): number =>
    phrases.reduce((sum, p) => {
      ctx.font = face(p, size)
      return sum + ctx.measureText(p.text).width
    }, 0)
  let size = 46
  while (size > 20 && widthAt(size) > max) size -= 2
  let x = left
  for (const p of phrases) {
    ctx.font = face(p, size)
    ctx.fillStyle = p.gold ? '#ffd98a' : '#ddd7f2'
    ctx.fillText(p.text, x, y)
    x += ctx.measureText(p.text).width
  }
}

/** Gold, moment and engraving as the red, green and blue of one picture. */
export function packMask(side: PrintedSide): Sheet {
  const out = blankSheet()
  out.ctx.fillStyle = '#000'
  out.ctx.fillRect(0, 0, W, H)
  out.ctx.globalCompositeOperation = 'lighter'
  const tint = ({ ctx }: Sheet, colour: string): void => {
    ctx.globalCompositeOperation = 'source-in'
    ctx.fillStyle = colour
    ctx.fillRect(0, 0, W, H)
  }
  tint(side.gold, '#f00')
  tint(side.engraving, '#00f')
  out.ctx.drawImage(side.gold.canvas, 0, 0)
  out.ctx.drawImage(side.when.canvas, 0, 0)
  out.ctx.drawImage(side.engraving.canvas, 0, 0)
  return out
}
