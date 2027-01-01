// ============================================================
// One song: Sing, the melody as bars on a lane
// ============================================================

import type { LineColors, LinePoint, Look } from '../canvas-ink'
import { drawVoiceLine, setFont, TONES } from '../canvas-ink'
import type { Lane } from '../geometry'
import { laneEdge, laneY } from '../geometry'
import type { SongNote } from '../song'
import { NOTES, until, wrap } from '../song'
import type { Drawing, Moment, Scene } from './scene'
import { laneTime, PAGE_LEAD_SEC } from './scene'

const TEAL: LineColors = ['rgba(45, 212, 191, 0)', '#35d8c6', '#eafffb']

/** A note on a lane: also the TV's at the party. */
export function placeOnLane(
  note: SongNote,
  at: Moment,
  lane: Lane,
  look: Look,
): void {
  const ahead = until(note.at, laneTime(at))
  const left = until(note.at, at.now)
  const w = Math.max(10, note.length * lane.perSec - 4)
  look.x = lane.x + lane.nowX + ahead * lane.perSec + w / 2
  look.y = laneY(lane, note.midi)
  look.w = w
  look.h = lane.noteH
  look.radius = lane.noteH / 2
  look.turn = 0
  look.tone = TONES.gold
  look.alpha = (left + note.length < 0 ? 0.45 : 1) * laneEdge(look.x, w, lane)
  look.glow = left <= 0 && left + note.length > 0 ? 1 : 0
  look.text = ''
  look.textAlpha = 0
}

/** The song's widest step is 7: what is further went to another octave, and
 *  no voice went there on the way. */
const NEW_OCTAVE_SEMITONES = 9

/**
 * The line of a voice on a lane, its newest point first. It runs back from
 * "now"; on a still page it runs from the page's first note to now.
 */
export function voicePoints(
  lane: Lane,
  at: Moment,
  voiceAt: (clock: number) => number | null,
  dy = 0,
): LinePoint[] {
  const points: LinePoint[] = []
  let last: number | null = null
  const point = (x: number, clock: number): void => {
    const midi = voiceAt(clock)
    const isApart =
      midi !== null &&
      last !== null &&
      Math.abs(midi - last) > NEW_OCTAVE_SEMITONES
    if (isApart) points.push({ x, y: null })
    points.push({ x, y: midi === null ? null : laneY(lane, midi) + dy })
    last = midi
  }
  if (at.still) {
    const page = laneTime(at)
    for (let t = at.now; t >= page - PAGE_LEAD_SEC; t -= 0.03) {
      point(
        lane.x + lane.nowX + (t - page) * lane.perSec,
        at.clock - at.now + t,
      )
    }
    return points
  }
  for (let x = lane.nowX; x >= 0; x -= 3) {
    point(lane.x + x, at.clock - (lane.nowX - x) / lane.perSec)
  }
  return points
}

/** How thick a voice is drawn on a lane. */
export function lineWeight(lane: Lane): number {
  if (lane.noteH > 20) return 1.35
  return lane.noteH < 12 ? 0.75 : 1
}

export const lineSpan = (
  lane: Lane,
  still: boolean,
): readonly [number, number] => [lane.x, lane.x + (still ? lane.w : lane.nowX)]

function drawWords(d: Drawing, scene: Scene): void {
  const { ctx, layout } = d
  const lane = layout.lane
  const tall = layout.shape === 'tall'
  const look = WORD_LOOK
  setFont(ctx, 600, tall ? 15 : 19, 'center')
  for (const note of NOTES) {
    scene.place(note, d, layout, look)
    if (look.alpha <= 0.05) continue
    const word = note.word.replace(',', '').toLowerCase()
    const y = look.y + lane.noteH / 2 + (tall ? 18 : 25)
    ctx.globalAlpha = d.alpha * look.alpha * 0.95
    if (!tall) {
      // Over the lighter part of the wide picture.
      ctx.strokeStyle = 'rgba(24, 15, 6, 0.62)'
      ctx.lineWidth = 5
      ctx.lineJoin = 'round'
      ctx.strokeText(word, look.x, y)
    }
    ctx.fillStyle = '#fff'
    ctx.fillText(word, look.x, y)
  }
  ctx.globalAlpha = 1
}

const WORD_LOOK: Look = {
  x: 0,
  y: 0,
  w: 0,
  h: 0,
  radius: 0,
  turn: 0,
  tone: TONES.gold,
  alpha: 0,
  glow: 0,
  text: '',
  textAlpha: 0,
  textSize: 0,
}

/** The faint lines a lane stands on: four notes of the song's key. */
export function drawLaneLines(d: Drawing, lane: Lane, color: string): void {
  d.ctx.fillStyle = color
  for (const midi of [62, 67, 71, 74]) {
    d.ctx.fillRect(lane.x, laneY(lane, midi), lane.w, 1)
  }
}

export const sing: Scene = {
  place: (note, at, layout, look) => placeOnLane(note, at, layout.lane, look),

  under(d) {
    const { ctx } = d
    const lane = d.layout.lane
    ctx.globalAlpha = d.alpha
    drawLaneLines(d, lane, 'rgba(255, 255, 255, 0.13)')
    if (!d.still) {
      const fill = ctx.createLinearGradient(
        0,
        lane.y - 20,
        0,
        lane.y + lane.h + 20,
      )
      fill.addColorStop(0, 'rgba(255, 255, 255, 0)')
      fill.addColorStop(0.5, 'rgba(255, 255, 255, 0.55)')
      fill.addColorStop(1, 'rgba(255, 255, 255, 0)')
      ctx.fillStyle = fill
      ctx.fillRect(lane.x + lane.nowX - 0.75, lane.y - 20, 1.5, lane.h + 40)
    }
    drawWords(d, sing)
  },

  over(d) {
    if (d.alpha < 0.3) return
    const lane = d.layout.lane
    drawVoiceLine(
      d.ctx,
      voicePoints(lane, { ...d, now: wrap(d.now) }, d.play.voiceAt),
      TEAL,
      lineSpan(lane, d.still),
      lineWeight(lane),
    )
  },
}
