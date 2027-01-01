// ============================================================
// One song: Karaoke Party, the melody on the TV
// ============================================================
//
// The TV stands in the room with everybody's line on it, each guest in the
// color of their phone. What the phones send up bursts at the TV's edge.

import { clamp, drawGlow, drawVoiceLine, easeOut, mix, roundRect, setFont, } from '../canvas-ink'
import type { Box } from '../geometry'
import { SIGN_BOX } from '../guest-signs'
import type { Cheer, Spark } from '../play-state'
import { GUESTS } from '../play-state'
import { barAt, examplePitch, loudness, NOTES, until, wrap } from '../song'
import { PARTY_CODE } from './party-code'
import type { Drawing, Scene } from './scene'
import { drawLaneLines, lineSpan, placeOnLane, voicePoints } from './sing'

/** The guests' lines are thinner than one voice alone. */
const LINE = 0.62 * 0.75
const SPARK_SEC = 0.75
const ROOM_FOR_NAMES = 240
/** A guest's sign: how long it flies, and when it has gone from the TV. */
const CHEER_FLIES_SEC = 0.42
const CHEER_SEC = 1.25

const textSize = (d: Drawing): number =>
  ({ tall: 14, wide: 22, low: 12 })[d.layout.shape]
const lyricSize = (d: Drawing): number =>
  ({ tall: 21, wide: 40, low: 17 })[d.layout.shape]

function drawTv(d: Drawing): void {
  const { ctx } = d
  const tv = d.layout.tv
  const beat = 0.5 + 0.5 * clamp(loudness('band', d.now) * 7)
  drawGlow(
    ctx,
    tv.x + tv.w / 2,
    tv.y + tv.h / 2,
    tv.w * 0.95,
    'rgba(118, 74, 220, 0.55)',
    d.alpha * (0.45 + 0.3 * beat),
  )
  drawGlow(
    ctx,
    tv.x + tv.w / 2,
    tv.y + tv.h * 1.5,
    tv.w * 0.7,
    'rgba(255, 186, 90, 0.4)',
    d.alpha * 0.35 * beat,
  )
  ctx.globalAlpha = d.alpha
  ctx.fillStyle = '#030305'
  roundRect(ctx, tv.x - 5, tv.y - 5, tv.w + 10, tv.h + 11, 9)
  ctx.fill()
  const fill = ctx.createLinearGradient(0, tv.y, 0, tv.y + tv.h)
  fill.addColorStop(0, '#1d1436')
  fill.addColorStop(1, '#0a0814')
  ctx.fillStyle = fill
  roundRect(ctx, tv.x, tv.y, tv.w, tv.h, 4)
  ctx.fill()
}

/** The song's name at the left, and who is singing at the right. */
function drawNames(d: Drawing): void {
  const { ctx } = d
  const tv = d.layout.tv
  const size = textSize(d)
  const y = tv.y + size * 1.75
  setFont(ctx, 600, size)
  ctx.fillStyle = '#fff'
  ctx.fillText(d.words.title, tv.x + size, y)
  // A TV in a squeezed window has room for the one or the others.
  if (tv.w < ROOM_FOR_NAMES) return
  ctx.textAlign = 'right'
  let x = tv.x + tv.w - size
  for (const guest of GUESTS.slice(0, Math.max(1, d.play.guests)).reverse()) {
    ctx.fillStyle = guest.color
    ctx.fillText(guest.name, x, y)
    x -= ctx.measureText(guest.name).width + size * 0.7
  }
}

function drawCode(d: Drawing, box: Box): void {
  const { ctx } = d
  // Two empty modules all round, or a phone cannot tell where it ends.
  const module = box.w / (PARTY_CODE.length + 4)
  ctx.globalAlpha = d.alpha
  ctx.fillStyle = '#fff'
  roundRect(ctx, box.x, box.y, box.w, box.h, Math.max(3, module * 1.4))
  ctx.fill()
  ctx.fillStyle = '#0a0812'
  PARTY_CODE.forEach((row, line) => {
    for (let column = 0; column < row.length; column++) {
      if (row[column] !== '#') continue
      ctx.fillRect(
        box.x + (2 + column) * module,
        box.y + (2 + line) * module,
        module + 0.15,
        module + 0.15,
      )
    }
  })
  const tall = d.layout.shape === 'tall'
  setFont(ctx, 500, tall ? 15 : 20)
  ctx.fillStyle = '#fff'
  ctx.fillText(d.words.scan, box.x, box.y + box.h + (tall ? 30 : 38))
}

/** The bar that is sung, word by word, at the foot of the TV. */
function drawLyric(d: Drawing): void {
  const { ctx } = d
  const tv = d.layout.tv
  const notes = NOTES.filter((note) => note.bar === barAt(d.now))
  setFont(ctx, 700, lyricSize(d))
  const line = notes.map((note) => note.word).join(' ')
  let x = tv.x + tv.w / 2 - ctx.measureText(line).width / 2
  for (const note of notes) {
    const sung = until(note.at, d.now) <= 0
    ctx.fillStyle = sung ? '#ffc864' : '#fff'
    ctx.globalAlpha = d.alpha * (sung ? 1 : 0.82)
    ctx.fillText(note.word, x, tv.y + tv.h * 0.9)
    x += ctx.measureText(`${note.word} `).width
  }
}

/** One thing a phone sent up: it flies to the TV and bursts there. */
function drawSpark(d: Drawing, spark: Spark): void {
  const { ctx } = d
  const at = (d.clock - spark.at) / SPARK_SEC
  if (at < 0 || at > 1.5) return
  const place = (share: number): readonly [number, number] => [
    mix(spark.fromX, spark.toX, share),
    mix(spark.fromY, spark.toY, share) - Math.sin(share * Math.PI) * 20,
  ]
  const [x, y] = place(easeOut(clamp(at)))
  const alpha = at > 1 ? 1 - (at - 1) * 2 : 1
  const radius = d.layout.shape === 'tall' ? 20 : 32
  drawGlow(ctx, x, y, radius, spark.color, alpha * 0.9)
  if (at >= 1) return
  ctx.globalAlpha = alpha * 0.8
  ctx.strokeStyle = spark.color
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(...place(easeOut(clamp(at - 0.14))))
  ctx.lineTo(x, y)
  ctx.stroke()
}

/** A guest's sign flies from their card onto the TV and stands there. */
function drawCheer(d: Drawing, cheer: Cheer): void {
  const since = d.clock - cheer.at
  if (since < 0 || since > CHEER_SEC) return
  const { ctx, layout } = d
  const { tv } = layout
  const { color, sign } = GUESTS[cheer.guest]
  const flown = d.still ? 1 : easeOut(clamp(since / CHEER_FLIES_SEC))
  const toX = tv.x + tv.w * (0.35 + cheer.guest * 0.17)
  const size = (layout.shape === 'low' ? 24 : 34) * mix(0.7, 1, flown)
  ctx.save()
  ctx.globalAlpha = d.alpha * clamp((CHEER_SEC - since) * 4)
  ctx.translate(
    mix(cheer.fromX, toX, flown),
    mix(cheer.fromY, tv.y + tv.h * 0.56, flown),
  )
  ctx.scale(size / SIGN_BOX, size / SIGN_BOX)
  ctx.translate(-SIGN_BOX / 2, -SIGN_BOX / 2)
  const path = new Path2D(sign.path)
  if (sign.filled) {
    ctx.fillStyle = color
    ctx.fill(path)
  } else {
    ctx.strokeStyle = color
    ctx.lineWidth = 2.4
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke(path)
  }
  ctx.restore()
}

export const party: Scene = {
  place(note, at, layout, look) {
    placeOnLane(note, at, layout.tvLane, look)
    look.glow *= 0.7
  },

  under(d) {
    const { ctx } = d
    const lane = d.layout.tvLane
    drawTv(d)
    drawNames(d)
    drawLaneLines(d, lane, 'rgba(255, 255, 255, 0.1)')
    if (!d.still) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
      ctx.fillRect(lane.x + lane.nowX, lane.y - 6, 1.2, lane.h + 12)
    }
    if (d.layout.code !== null) drawCode(d, d.layout.code)
    drawLyric(d)
    ctx.globalAlpha = 1
  },

  over(d) {
    if (d.alpha < 0.5) return
    const { ctx, layout } = d
    const { tv, tvLane } = layout
    const spread = layout.shape === 'tall' ? 0.55 : 1
    ctx.save()
    ctx.beginPath()
    ctx.rect(tv.x, tv.y, tv.w, tv.h)
    ctx.clip()
    GUESTS.slice(0, d.play.guests).forEach((guest, index) => {
      const late = index * 0.018
      drawVoiceLine(
        ctx,
        voicePoints(
          tvLane,
          { ...d, clock: d.clock - late },
          (clock) => examplePitch(wrap(clock)),
          guest.offset * spread,
        ),
        [`${guest.color}00`, guest.color, '#ffffff'],
        lineSpan(tvLane, d.still),
        LINE,
      )
    })
    ctx.restore()
    for (const spark of d.play.sparks) drawSpark(d, spark)
    for (const cheer of d.play.cheers) drawCheer(d, cheer)
    ctx.globalAlpha = 1
  },
}
