// ============================================================
// Twin picture — the painting on the twin's side of the card
// ============================================================
//
// Loads what the card's print waits for, the font and the twin's portrait,
// and answers with the painter. A portrait that does not come (no network, a
// build without the portraits) leaves the singer's constellation, drawn in
// the card's own gold and blue, so there is always somebody on the card.
//
// The portraits are 4:5 and the card is narrower, so each is drawn as high as
// the sheet and cut at its sides. The piano keys stand at the card's left
// edge, so a face sits right of the middle: the cut comes off the right.

import '@fontsource-variable/inter'
import { CARD_FONT } from '@/lib/twin-reveal/card-print'
import type { PaintSheet } from '@/lib/twin-reveal/flat-card'

interface ArtStar {
  readonly x: number
  readonly y: number
  readonly r?: number
  /** Blue and small, without a glow of its own. */
  readonly dim?: boolean
}

/** A singer's likeness, from whoever keeps the singers (LegendCaricature). */
export interface SingerArt {
  /** The portrait's address, or none in a build that leaves them out. */
  readonly portrait: string | undefined
  /** The drawing for when no portrait comes, 220 wide and 280 high. */
  readonly shapes: readonly string[]
  readonly marks: readonly string[]
  readonly stars: readonly ArtStar[]
  /** The stars, by their place in the list, that a line joins. */
  readonly lines: readonly (readonly [number, number])[]
}

/** The card waits this long for a font or a portrait, and no longer. */
const WAIT_MS = 5000

const within = <T>(work: Promise<T>, otherwise: T): Promise<T> =>
  new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(otherwise), WAIT_MS)
    work
      .catch(() => otherwise)
      .then((value) => {
        window.clearTimeout(timer)
        resolve(value)
      })
      .catch(() => resolve(otherwise))
  })

/** Brings in the card's font for these words: some need its second file. */
async function loadFont(words: string): Promise<void> {
  const fonts = (document as Partial<Pick<Document, 'fonts'>>).fonts
  await fonts?.load(`700 40px ${CARD_FONT}`, words)
}

function loadPicture(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const picture = new Image()
    picture.decoding = 'async'
    picture.onload = () => {
      // Decoded now, beside the page, rather than as it is first drawn.
      if (typeof picture.decode !== 'function') resolve(picture)
      else
        picture.decode().then(
          () => resolve(picture),
          () => resolve(picture),
        )
    }
    picture.onerror = () => resolve(null)
    picture.src = src
  })
}

/**
 * Where a portrait's middle goes across the sheet, as a part of its width:
 * right of the keys. All the faces in the catalogue were looked at there.
 */
const MIDDLE = 0.56

/** A portrait over the whole sheet, its cut mostly off the right side. */
export function portraitPainter(picture: HTMLImageElement): PaintSheet {
  return (ctx, width, height) => {
    const scale = Math.max(
      width / picture.naturalWidth,
      height / picture.naturalHeight,
    )
    const w = picture.naturalWidth * scale
    const h = picture.naturalHeight * scale
    const x = Math.min(0, Math.max(width - w, MIDDLE * width - w / 2))
    ctx.drawImage(picture, x, 0, w, h)
  }
}

/** The singer as stars, over the sky every portrait has. */
export function constellationPainter(art: SingerArt): PaintSheet {
  return (ctx, width, height) => {
    const sky = ctx.createLinearGradient(0, 0, 0, height)
    sky.addColorStop(0, '#241f5c')
    sky.addColorStop(0.55, '#17133d')
    sky.addColorStop(1, '#090714')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, width, height)
    // Their drawing is 220 by 280; the bust stands a little right, like a face.
    const scale = height / 300
    ctx.save()
    ctx.translate(width * MIDDLE - 110 * scale, height * 0.06)
    ctx.scale(scale, scale)
    ctx.fillStyle = '#8fa3ff'
    for (let i = 0; i < 90; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453
      const b = Math.sin(i * 78.233) * 12543.1234
      ctx.globalAlpha = 0.2 + 0.3 * (a - Math.floor(a))
      ctx.beginPath()
      ctx.arc(
        -10 + (a - Math.floor(a)) * 240,
        -18 + (b - Math.floor(b)) * 300,
        0.4 + (b - Math.floor(b)) * 0.8,
        0,
        7,
      )
      ctx.fill()
    }
    ctx.globalAlpha = 1
    const body = ctx.createLinearGradient(0, 0, 0, 280)
    body.addColorStop(0, 'rgba(150,165,255,.34)')
    body.addColorStop(1, 'rgba(120,110,220,.12)')
    ctx.fillStyle = body
    ctx.strokeStyle = 'rgba(170,182,255,.4)'
    ctx.lineWidth = 0.8
    for (const d of art.shapes) {
      const shape = new Path2D(d)
      ctx.fill(shape)
      ctx.stroke(shape)
    }
    ctx.fillStyle = 'rgba(255,214,130,.45)'
    ctx.strokeStyle = 'rgba(255,224,150,.8)'
    for (const d of art.marks) {
      const mark = new Path2D(d)
      ctx.fill(mark)
      ctx.stroke(mark)
    }
    ctx.strokeStyle = 'rgba(255,225,150,.55)'
    ctx.lineWidth = 1
    ctx.lineCap = 'round'
    for (const [from, to] of art.lines) {
      ctx.beginPath()
      ctx.moveTo(art.stars[from].x, art.stars[from].y)
      ctx.lineTo(art.stars[to].x, art.stars[to].y)
      ctx.stroke()
    }
    for (const star of art.stars) {
      const dim = star.dim === true
      ctx.fillStyle = dim ? '#9fb0ff' : '#ffe9a8'
      ctx.shadowColor = dim ? '#9fb0ff' : '#ffd98a'
      ctx.shadowBlur = 26
      ctx.beginPath()
      ctx.arc(star.x, star.y, star.r ?? (dim ? 1.8 : 2.4), 0, 7)
      ctx.fill()
    }
    ctx.restore()
  }
}

/**
 * Everything the print waits for. Settles within WAIT_MS whatever happens:
 * without its font the card is printed in the device's own.
 */
export async function twinMaterials(
  art: SingerArt,
  words: string,
): Promise<PaintSheet> {
  const src = art.portrait
  const [picture] = await Promise.all([
    src === undefined ? Promise.resolve(null) : within(loadPicture(src), null),
    within(loadFont(words), undefined),
  ])
  return picture === null ? constellationPainter(art) : portraitPainter(picture)
}
