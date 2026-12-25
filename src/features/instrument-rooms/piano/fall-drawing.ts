// ============================================================
// Fall drawing: the notes coming straight down onto their keys
// ============================================================
//
// One canvas, drawn once a frame from the beat the song is at. A note stands
// over its own key and is as tall as it is long. What landed is filled and
// carries a tick, what was missed is an empty outline: never the colour alone
// (PG-ROOM-9).

import type { PianoKeyWindow } from '@/features/piano-night/piano-key-window'
import { isInKeyWindow, keyCenterPercent, } from '@/features/piano-night/piano-key-window'
import type { ScoreNote } from '../run/room-score'
import type { NoteMark } from '../run/run-ledger'

export interface FallScene {
  /** In order of their beats. */
  readonly notes: readonly ScoreNote[]
  readonly beat: number
  readonly keys: PianoKeyWindow
  /** Beats from the top of the picture down to the keys. */
  readonly beatsAhead: number
  readonly markOf: (noteId: string) => NoteMark | undefined
  /** The parts played with the left hand, drawn in the second tone. */
  readonly isLeft: (note: ScoreNote) => boolean
}

const TONES = {
  right: '#58a6ff',
  left: '#7ee0c3',
  ink: '#f3f5f8',
  lane: 'rgb(243 245 248 / 9%)',
  line: 'rgb(243 245 248 / 46%)',
}
const BLACK = new Set([1, 3, 6, 8, 10])
/** The longest a note still on the keys may have started before. */
const LOOK_BACK_BEATS = 16

export function drawFall(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: FallScene,
): void {
  context.clearRect(0, 0, width, height)
  const { keys, beat, beatsAhead } = scene
  const line = height - 2
  const perBeat = line / beatsAhead
  let whites = 0
  for (let midi = keys.startMidi; midi <= keys.endMidi; midi += 1)
    if (!BLACK.has(midi % 12)) whites += 1
  const whiteWidth = width / whites

  context.strokeStyle = TONES.lane
  context.lineWidth = 1.25
  context.beginPath()
  for (let lane = 1; lane < whites; lane += 1) {
    const x = lane * whiteWidth
    context.moveTo(x, 0)
    context.lineTo(x, line)
  }
  context.stroke()
  context.strokeStyle = TONES.line
  context.beginPath()
  context.moveTo(0, line)
  context.lineTo(width, line)
  context.stroke()

  for (const note of scene.notes) {
    if (note.startBeat > beat + beatsAhead) break
    if (note.startBeat < beat - LOOK_BACK_BEATS) continue
    const end = note.startBeat + note.duration
    if (end <= beat) continue
    const bottom = line - Math.max(0, note.startBeat - beat) * perBeat
    const top = Math.min(bottom - 6, line - (end - beat) * perBeat)
    const tone = scene.isLeft(note) ? TONES.left : TONES.right
    if (!isInKeyWindow(note.midi, keys)) {
      // Off the screen's keys: a mark at the side it lies on.
      const low = note.midi < keys.startMidi
      context.fillStyle = tone
      context.globalAlpha = 0.7
      context.fillRect(low ? 0 : width - 4, top, 4, bottom - top)
      context.globalAlpha = 1
      continue
    }
    const centre = ((keyCenterPercent(note.midi, keys) ?? 0) / 100) * width
    const wide = whiteWidth * (BLACK.has(note.midi % 12) ? 0.54 : 0.74)
    const mark = scene.markOf(note.id)
    context.beginPath()
    context.roundRect(
      centre - wide / 2,
      top,
      wide,
      bottom - top,
      Math.min(6, wide / 3),
    )
    if (mark === 'missed') {
      context.strokeStyle = tone
      context.globalAlpha = 0.6
      context.lineWidth = 1.25
      context.stroke()
      context.globalAlpha = 1
      continue
    }
    context.fillStyle = tone
    context.globalAlpha = note.startBeat <= beat || mark === 'landed' ? 1 : 0.82
    context.fill()
    context.globalAlpha = 1
    if (mark === 'landed' && bottom - top >= 14) {
      const size = Math.min(10, wide * 0.5)
      const y = bottom - 9
      context.strokeStyle = '#0d1117'
      context.lineWidth = 2
      context.beginPath()
      context.moveTo(centre - size / 2, y)
      context.lineTo(centre - size / 8, y + size / 3)
      context.lineTo(centre + size / 2, y - size / 3)
      context.stroke()
    }
  }
}
