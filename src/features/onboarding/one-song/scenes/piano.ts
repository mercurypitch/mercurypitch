// ============================================================
// One song: Piano Night, the melody falling on a keyboard
// ============================================================

import { clamp, deep, drawNote, freshLook, light, roundRect, setFont, TONES, } from '../canvas-ink'
import type { Keys, Layout } from '../geometry'
import { isBlack, keyBox } from '../geometry'
import { LEFT_HAND, NOTES, until } from '../song'
import type { Drawing, Scene } from './scene'
import { laneTime } from './scene'
import { drawTimingWord, WORD_SEC } from './timing-word'

/** Notes come in under the title: they fade in over this much. */
const FADE_IN = 70

/** Where the row of instruments and the title end on a phone on its side. */
const LOW_PICKER_W = 400
const LOW_PICKER_FOOT = 96
const LOW_TITLE_W = 250
const LOW_TITLE_FOOT = 134

const LEFT_LOOK = freshLook()

/**
 * How far a key is down: 1 pressed, 0 at rest, and below zero while its note
 * is on the way, lit by how near it is.
 */
function pressOf(d: Drawing, midi: number): number {
  const struck = d.play.keys.some(
    (key) => key.midi === midi && d.clock - key.at < 0.3,
  )
  if (struck) return 1
  let press = 0
  for (const note of NOTES) {
    if (note.midi !== midi) continue
    const since = d.clock - d.play.played[note.index]
    if (since >= 0 && since < Math.max(0.25, note.length * 0.8)) return 1
    const left = until(note.at, d.now)
    if (press === 0 && left > -0.1 && left < 0.9) press = -(1 - left)
  }
  return press
}

function whiteKey(
  ctx: CanvasRenderingContext2D,
  keys: Keys,
  midi: number,
  press: number,
): void {
  const key = keyBox(keys, midi)
  const down = press > 0
  const fill = ctx.createLinearGradient(0, keys.y, 0, keys.y + keys.h)
  fill.addColorStop(0, '#cfc8ba')
  fill.addColorStop(0.12, '#f3eee3')
  fill.addColorStop(0.93, '#fffaf0')
  fill.addColorStop(1, '#b9b1a1')
  ctx.fillStyle = fill
  roundRect(
    ctx,
    key.x + 1,
    keys.y + (down ? 2 : 0),
    key.w - 2,
    keys.h - (down ? 0 : 2),
    5,
  )
  ctx.fill()
  if (press !== 0) {
    const shown = ctx.globalAlpha
    ctx.globalAlpha = shown * (down ? press * 0.85 : -press * 0.4)
    ctx.fillStyle = down ? deep(TONES.coral) : light(TONES.coral)
    ctx.fill()
    ctx.globalAlpha = shown
  }
  if (midi % 12 === 0) {
    ctx.fillStyle = '#6b6456'
    setFont(ctx, 500, 13, 'center')
    ctx.fillText(`C${midi / 12 - 1}`, key.x + key.w / 2, keys.y + keys.h - 12)
  }
}

function blackKey(
  ctx: CanvasRenderingContext2D,
  keys: Keys,
  midi: number,
  down: boolean,
): void {
  const key = keyBox(keys, midi)
  ctx.fillStyle = down ? deep(TONES.coral) : '#16151a'
  roundRect(ctx, key.x, keys.y, key.w, keys.h * 0.6, 4)
  ctx.fill()
  ctx.fillStyle = 'rgba(255, 255, 255, 0.13)'
  roundRect(ctx, key.x + 2, keys.y, key.w - 4, keys.h * 0.55, 3)
  ctx.fill()
  ctx.fillStyle = down ? deep(TONES.coral) : '#0d0c10'
  roundRect(ctx, key.x + 3, keys.y, key.w - 6, keys.h * 0.52, 3)
  ctx.fill()
}

function drawKeyboard(d: Drawing): void {
  const { ctx } = d
  const keys = d.layout.keys
  ctx.fillStyle = '#08080b'
  ctx.fillRect(keys.x, keys.y - 2, keys.w, keys.h + 4)
  const presses = new Map<number, number>()
  for (let midi = keys.lowest; midi <= keys.highest; midi++) {
    presses.set(midi, pressOf(d, midi))
  }
  for (const [midi, press] of presses) {
    if (!isBlack(midi)) whiteKey(ctx, keys, midi, press)
  }
  for (const [midi, press] of presses) {
    if (isBlack(midi)) blackKey(ctx, keys, midi, press > 0)
  }
  ctx.fillStyle = '#8d2530'
  ctx.fillRect(keys.x, keys.y - 3, keys.w, 3)
}

/** Over the key that was hit last, where it took a note of the melody. */
function drawWord(d: Drawing): void {
  const last = d.play.keys.at(-1)
  if (last === undefined || last.word === null) return
  const since = d.clock - last.at
  if (since > WORD_SEC) return
  const keys = d.layout.keys
  const key = keyBox(keys, last.midi)
  const place = { x: key.x + key.w / 2, foot: keys.y - 26 }
  drawTimingWord(d, last.word, since, place)
}

function drawLeftHand(d: Drawing): void {
  const keys = d.layout.keys
  for (const note of LEFT_HAND) {
    if (note.midi < keys.lowest) continue
    const ahead = until(note.at, laneTime(d))
    const top = keys.y - 3 - (ahead + note.length) * keys.perSec + 4
    const foot = Math.min(keys.y - 3, keys.y - 3 - ahead * keys.perSec)
    if (foot - top <= 1 || foot <= keys.top) continue
    const key = keyBox(keys, note.midi)
    const look = LEFT_LOOK
    look.x = key.x + key.w / 2
    look.y = (top + foot) / 2
    look.w = key.w - 6
    look.h = foot - top
    look.radius = 8
    look.tone = TONES.cyan
    look.alpha = d.alpha * clamp((foot - keys.top) / FADE_IN) * 0.9
    look.glow = ahead <= 0 ? 0.6 : 0
    drawNote(d.ctx, look)
  }
}

export const piano: Scene = {
  place(note, at, layout, look) {
    const keys = layout.keys
    const ahead = until(note.at, laneTime(at))
    const left = until(note.at, at.now)
    const key = keyBox(keys, note.midi)
    const foot = Math.min(keys.y - 3 - ahead * keys.perSec, keys.y - 3)
    const top = Math.max(
      keys.y - 3 - (ahead + note.length) * keys.perSec + 4,
      keys.top,
    )
    look.x = key.x + key.w / 2
    look.w = key.w - 6
    look.h = Math.max(0, foot - top)
    look.y = (top + foot) / 2
    look.radius = 8
    look.turn = 0
    look.tone = TONES.coral
    const gone = at.still && left + note.length < 0
    look.alpha =
      look.h > 1 ? clamp((foot - keys.top) / FADE_IN) * (gone ? 0.4 : 1) : 0
    look.glow = left <= 0.02 && left + note.length > 0 ? 1 : 0
    look.text = ''
    look.textAlpha = 0
  },

  under(d) {
    const { ctx } = d
    const keys = d.layout.keys
    ctx.globalAlpha = d.alpha * 0.72
    const fill = ctx.createLinearGradient(0, keys.top, 0, keys.y)
    fill.addColorStop(0, 'rgba(5, 7, 9, 0)')
    fill.addColorStop(1, 'rgba(5, 7, 9, 0.95)')
    ctx.fillStyle = fill
    ctx.fillRect(keys.x, keys.top, keys.w, keys.y - keys.top)
    ctx.globalAlpha = d.alpha * 0.5
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)'
    for (let midi = keys.lowest; midi <= keys.highest; midi++) {
      if (midi % 12 !== 0 && midi % 12 !== 5) continue
      ctx.fillRect(
        keyBox(keys, midi).x,
        keys.top + 20,
        1,
        keys.y - keys.top - 20,
      )
    }
    if (keys.leftHand) drawLeftHand(d)
    ctx.globalAlpha = 1
  },

  over(d) {
    const { ctx } = d
    ctx.save()
    ctx.globalAlpha = d.alpha
    if (d.alpha < 1) ctx.translate(0, (1 - d.alpha) * d.layout.keys.h * 0.5)
    drawKeyboard(d)
    ctx.restore()
    drawWord(d)
    ctx.globalAlpha = 1
  },
}

/**
 * Notes come in under the title, never behind it: what the falling notes drew
 * up there is wiped away again, softly at its edge. On a phone on its side
 * that is the title's corner and the row of instruments over it.
 */
export function clearTitle(
  ctx: CanvasRenderingContext2D,
  layout: Layout,
): void {
  const wipe = (w: number, y: number, soft: number): void => {
    const fill = ctx.createLinearGradient(0, y - 8, 0, y + soft)
    fill.addColorStop(0, '#000')
    fill.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = fill
    ctx.fillRect(0, 0, w, y + soft)
  }
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  if (layout.shape === 'low') {
    wipe(LOW_PICKER_W, LOW_PICKER_FOOT, 12)
    wipe(LOW_TITLE_W, LOW_TITLE_FOOT, 12)
  } else {
    wipe(layout.w, layout.keys.top, 34)
  }
  ctx.restore()
}
