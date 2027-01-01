// ============================================================
// One song: Guitar Night, the melody as frets on six strings
// ============================================================

import { clamp, setFont, TONES } from '../canvas-ink'
import type { Strings } from '../geometry'
import { laneEdge } from '../geometry'
import { chordAt, CHORDS, until } from '../song'
import type { Drawing, Scene } from './scene'
import { laneTime } from './scene'

/** Where the melody is played, an octave down: the string, highest first, and
 *  the fret. */
const TAB: Readonly<Record<number, readonly [number, number]>> = {
  50: [3, 0],
  52: [3, 2],
  54: [3, 4],
  55: [2, 0],
  57: [2, 2],
  59: [1, 0],
  60: [1, 1],
  62: [1, 3],
}

/** How long a struck string is seen to swing, seconds. */
const RINGS_SEC = 1.1

function drawString(d: Drawing, strings: Strings, index: number): void {
  const { ctx } = d
  const y = strings.y + index * strings.gap
  const since = d.clock - d.play.strings[index]
  const ringing = since >= 0 && since < RINGS_SEC && !d.still
  const swing = ringing ? Math.exp(-since * 3.4) * strings.gap * 0.26 : 0
  const width = 1 + index * 0.42
  ctx.globalAlpha = d.alpha
  ctx.strokeStyle = index < 3 ? '#e9e3d6' : '#d6a767'
  ctx.lineWidth = width * (ringing ? 1.3 : 1)
  ctx.beginPath()
  if (!ringing) {
    ctx.moveTo(strings.x, y)
    ctx.lineTo(strings.x + strings.w, y)
    ctx.stroke()
    return
  }
  for (let step = 0; step <= 40; step++) {
    const along = step / 40
    const wave =
      Math.sin(Math.PI * along * (1 + (index % 3))) *
      Math.cos(since * 62 + index)
    const at = y + swing * wave
    if (step === 0) ctx.moveTo(strings.x, at)
    else ctx.lineTo(strings.x + along * strings.w, at)
  }
  ctx.stroke()
  if (swing <= 1) return
  ctx.globalAlpha = (d.alpha * 0.3 * swing) / (strings.gap * 0.26)
  ctx.lineWidth = width + 7
  ctx.stroke()
}

/** The chord that sounds, large, and the next one sliding in beside it. */
function drawChords(d: Drawing, strings: Strings): void {
  const { ctx } = d
  const size = strings.chordSize
  if (size === 0) return
  const index = chordAt(d.now)
  const chord = CHORDS[index]
  const next = CHORDS[(index + 1) % CHORDS.length]
  const wait = clamp(until(next.at, d.now) / 2.5)
  const y = strings.y - size * 0.52
  ctx.globalAlpha = d.alpha
  ctx.fillStyle = '#fff'
  setFont(ctx, 600, size)
  ctx.fillText(chord.name, strings.chordX, y)
  const width = ctx.measureText(chord.name).width
  ctx.globalAlpha = d.alpha * 0.72
  setFont(ctx, 500, size * 0.5)
  ctx.fillText(next.name, strings.chordX + width + 22 + wait * 26, y)
}

export const guitar: Scene = {
  place(note, at, layout, look) {
    const strings = layout.strings
    const ahead = until(note.at, laneTime(at))
    const left = until(note.at, at.now)
    const [string, fret] = TAB[note.midi - 12]
    look.x = strings.x + strings.nowX + ahead * strings.perSec
    look.y = strings.y + string * strings.gap
    look.w = strings.disc
    look.h = strings.disc
    look.radius = strings.disc / 2
    look.turn = 0
    look.tone = TONES.amber
    look.alpha =
      laneEdge(look.x, strings.disc, { ...strings, h: 0 }) *
      (left < -0.15 ? 0.35 : 1)
    look.glow = left < 0.1 && left > -0.25 ? 1 : 0
    look.text = String(fret)
    look.textAlpha = 1
    look.textSize = strings.disc * 0.56
  },

  under(d) {
    const { ctx } = d
    const strings = d.layout.strings
    const foot = strings.y + 5 * strings.gap
    ctx.globalAlpha = d.alpha * 0.66
    const fill = ctx.createLinearGradient(0, strings.y - 70, 0, foot + 50)
    fill.addColorStop(0, 'rgba(8, 6, 4, 0)')
    fill.addColorStop(0.28, 'rgba(8, 6, 4, 0.92)')
    fill.addColorStop(0.82, 'rgba(8, 6, 4, 0.92)')
    fill.addColorStop(1, 'rgba(8, 6, 4, 0)')
    ctx.fillStyle = fill
    ctx.fillRect(strings.x, strings.y - 70, strings.w, 5 * strings.gap + 120)
    for (let index = 0; index < 6; index++) drawString(d, strings, index)
    if (!d.still) {
      ctx.globalAlpha = d.alpha * 0.8
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
      ctx.fillRect(
        strings.x + strings.nowX - 0.75,
        strings.y - 16,
        1.5,
        5 * strings.gap + 32,
      )
    }
    drawChords(d, strings)
    ctx.globalAlpha = 1
  },
}
