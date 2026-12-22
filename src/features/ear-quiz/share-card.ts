// ============================================================
// Ear Quiz — the card a friend is sent
// ============================================================
//
// 1080 by 1350, which a chat and a feed both show whole. The ear's name, then
// what it does in words anybody can picture, each over its round's drawing,
// lit as far as this ear hears. Merc asks for theirs at the foot. A match
// that was won is under the name; one that was lost is nobody's business.
//
// Loaded with the result, not with the tap: Safari drops a share that has to
// wait for a download first.

import { cardToPngBlob, datedFilename, shareCard, shareOutcomeStatus, } from '@/lib/card-share'
import type { RoundId } from '@/lib/ear/quiz-rounds'
import { ROUNDS, TUNE } from '@/lib/ear/quiz-rounds'
import { EAR_QUIZ } from './ear-quiz.messages'
import type { EarReadings } from './quiz-ear'
import { matchEars, nameEar, NO_TUNE, readingOf, trackPlace } from './quiz-ear'
import { quizLink } from './quiz-link'
import { likeWords, readingWords, shareWords } from './reading-words'

const WIDTH = 1080
const HEIGHT = 1350
const MARGIN = 84
const SPAN = WIDTH - MARGIN * 2
const DISPLAY = "'Outfit Variable', 'Outfit', system-ui, sans-serif"
const TEXT = "'Inter Variable', 'Inter', system-ui, sans-serif"
/** Printed on the card, where it is read and typed: no tags on it. */
export const CARD_URL = 'mercurypitch.com/ear-quiz'
const MERC = '/onboarding/coach/merc-celebrate.webp'
const MERC_SIZE = 236
const MARK = '/brand-mark.svg'
/** The first reading's name, and from one to the next. */
const ROWS_AT = 452
const ROW = 246

/** Each round's two lights, as the page sets them (ear-quiz.module.css). */
const LIGHT: Readonly<Record<RoundId, readonly [string, string]>> = {
  tones: ['#9a87f0', '#5d8cff'],
  clicks: ['#7fdcf5', '#5d8cff'],
  tune: ['#6f9bff', '#7fdcf5'],
}

type Canvas = CanvasRenderingContext2D

function drawGround(ctx: Canvas): void {
  const ground = ctx.createLinearGradient(0, 0, 0, HEIGHT)
  ground.addColorStop(0, '#050816')
  ground.addColorStop(0.45, '#0a1030')
  ground.addColorStop(1, '#05081a')
  ctx.fillStyle = ground
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  // Merc's light, at the foot, and a fainter one over the name.
  for (const [x, y, reach, light] of [
    [880, 1210, 560, 0.4],
    [240, 140, 620, 0.22],
  ]) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, reach)
    glow.addColorStop(0, `rgba(124, 77, 255, ${light})`)
    glow.addColorStop(1, 'rgba(124, 77, 255, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  }
}

/** One line of text. */
function write(
  ctx: Canvas,
  text: string,
  font: string,
  color: string,
  x: number,
  y: number,
  align: CanvasTextAlign = 'left',
): void {
  ctx.font = font
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.fillText(text, x, y)
}

/** The largest size, from `most` down to `least`, that sets every line across
 *  the card. */
function sizeFor(
  ctx: Canvas,
  lines: readonly string[],
  most: number,
  least: number,
): number {
  const fits = (size: number): boolean => {
    ctx.font = `600 ${size}px ${DISPLAY}`
    return lines.every((line) => ctx.measureText(line).width <= SPAN)
  }
  let size = most
  while (size > least && !fits(size)) size--
  return size
}

function lightAcross(ctx: Canvas, round: RoundId): CanvasGradient {
  const light = ctx.createLinearGradient(MARGIN, 0, MARGIN + SPAN, 0)
  light.addColorStop(0, LIGHT[round][0])
  light.addColorStop(1, LIGHT[round][1])
  return light
}

/** A gap that closes, lit as far as this ear still hears it. */
function drawGap(
  ctx: Canvas,
  ear: EarReadings,
  round: 'tones' | 'clicks',
  y: number,
): void {
  const half = (place: number): number => 28 - 24 * place
  const x = (place: number): number => MARGIN + SPAN * place
  const mark = trackPlace(round, readingOf(ear, round))
  ctx.globalAlpha = 0.62
  ctx.fillStyle = lightAcross(ctx, round)
  ctx.beginPath()
  ctx.moveTo(x(0), y - half(0))
  ctx.lineTo(x(mark), y - half(mark))
  ctx.lineTo(x(mark), y + half(mark))
  ctx.lineTo(x(0), y + half(0))
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  ctx.strokeStyle = 'rgba(200, 205, 235, 0.7)'
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(x(0), y + side * half(0))
    ctx.lineTo(x(1), y + side * half(1))
    ctx.stroke()
  }
  ctx.lineWidth = 9
  ctx.strokeStyle = '#ffffff'
  ctx.beginPath()
  ctx.moveTo(x(mark), y - 30)
  ctx.lineTo(x(mark), y + 30)
  ctx.stroke()
}

const BEAD_R = 21

/** The tune's beads, lit as far as it was held. */
function drawBeads(ctx: Canvas, notes: number, y: number): void {
  const apart = (SPAN - BEAD_R * 2) / (TUNE.max - 1)
  for (let note = 1; note <= TUNE.max; note++) {
    ctx.beginPath()
    ctx.arc(MARGIN + BEAD_R + (note - 1) * apart, y, BEAD_R, 0, Math.PI * 2)
    if (notes > NO_TUNE && note <= notes) {
      ctx.fillStyle = lightAcross(ctx, 'tune')
      ctx.fill()
    } else {
      ctx.lineWidth = 3
      ctx.strokeStyle = 'rgba(200, 205, 235, 0.4)'
      ctx.stroke()
    }
  }
}

/** A picture, or nothing: a card without one is still a card. */
function loadPicture(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const picture = new Image()
    picture.onload = () => resolve(picture)
    picture.onerror = () => resolve(null)
    picture.src = src
  })
}

/** The page's own faces, or the fallback behind them. A canvas does not wait
 *  for a font the way the page does. */
async function loadFaces(): Promise<void> {
  await Promise.all(
    [`600 104px ${DISPLAY}`, `600 34px ${TEXT}`, `500 34px ${TEXT}`].map(
      (face) => document.fonts.load(face),
    ),
  ).catch(() => undefined)
}

export async function drawEarCard(
  ear: EarReadings,
  theirs: EarReadings | null = null,
): Promise<Blob> {
  const [merc, mark] = await Promise.all([
    loadPicture(MERC),
    loadPicture(MARK),
    loadFaces(),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (ctx === null) throw new Error('No 2D canvas to draw the ear card on')

  drawGround(ctx)
  ctx.textBaseline = 'alphabetic'
  if (mark !== null) ctx.drawImage(mark, MARGIN, 66, 48, 48)
  const brandX = MARGIN + (mark === null ? 0 : 64)
  write(ctx, EAR_QUIZ.cardBrand, `600 36px ${DISPLAY}`, '#b6bdd1', brandX, 102)

  const name = nameEar(ear)
  const title = EAR_QUIZ.cardName(name)
  const large = `600 ${sizeFor(ctx, [title], 108, 56)}px ${DISPLAY}`
  write(ctx, title, large, '#f4f1ff', MARGIN, 246)
  write(ctx, EAR_QUIZ.cardWhy(name), `500 38px ${TEXT}`, '#b6bdd1', MARGIN, 312)
  const match = theirs === null ? null : matchEars(ear, theirs)
  if (match !== null && match.you > match.them) {
    const won = EAR_QUIZ.cardWon({ you: match.you, them: match.them })
    write(ctx, won, `600 38px ${DISPLAY}`, '#8ff5e3', MARGIN, 368)
  }

  // One size for what the ear does in all three rounds.
  const does = ROUNDS.map((round) => likeWords(ear, round, 'theirs'))
  const middle = `600 ${sizeFor(ctx, does, 46, 30)}px ${DISPLAY}`
  ROUNDS.forEach((round, i) => {
    const top = ROWS_AT + i * ROW
    const label = EAR_QUIZ.readingName(round)
    write(ctx, label, `500 34px ${TEXT}`, '#b6bdd1', MARGIN, top)
    const value = readingWords(ear, round)
    const right = MARGIN + SPAN
    write(ctx, value, `600 34px ${TEXT}`, '#ffffff', right, top, 'right')
    write(ctx, does[i], middle, '#f4f1ff', MARGIN, top + 54)
    if (round === 'tune') drawBeads(ctx, ear.notes, top + 108)
    else drawGap(ctx, ear, round, top + 108)
  })

  if (merc !== null) {
    const x = WIDTH - MARGIN - MERC_SIZE + 24
    ctx.drawImage(merc, x, HEIGHT - MERC_SIZE - 24, MERC_SIZE, MERC_SIZE)
  }
  write(ctx, EAR_QUIZ.cardAsk, `600 62px ${DISPLAY}`, '#f4f1ff', MARGIN, 1236)
  write(ctx, CARD_URL, `500 38px ${TEXT}`, '#8ff5e3', MARGIN, 1296)
  return cardToPngBlob(canvas)
}

/** Sends the card out. The line to show after, or null when the sheet was
 *  closed without sending. */
export async function shareEar(
  card: Blob,
  ear: EarReadings,
): Promise<ReturnType<typeof shareOutcomeStatus>> {
  const link = quizLink(ear)
  const outcome = await shareCard(card, datedFilename('my-ear'), {
    title: EAR_QUIZ.shareTitle,
    text: shareWords(ear, link),
    link,
  })
  return shareOutcomeStatus(outcome, true)
}
