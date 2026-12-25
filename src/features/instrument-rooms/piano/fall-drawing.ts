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
  lane: 'rgb(243 245 248 / 9%)',
  line: 'rgb(243 245 248 / 46%)',
}
const BLACK = new Set([1, 3, 6, 8, 10])
/** The longest a note still on the keys may have started before. */
const LOOK_BACK_BEATS = 16

/** Where everything stands in a picture of this size. */
interface Plan {
  readonly context: CanvasRenderingContext2D
  readonly width: number
  /** The line the notes land on. */
  readonly line: number
  readonly perBeat: number
  readonly whites: number
}

/** One note's place in the picture, top to bottom, and its tone. */
interface Block {
  readonly note: ScoreNote
  readonly top: number
  readonly bottom: number
  readonly tone: string
  readonly sounding: boolean
}

const isBlack = (midi: number): boolean => BLACK.has(midi % 12)

function whiteKeys(keys: PianoKeyWindow): number {
  let whites = 0
  for (let midi = keys.startMidi; midi <= keys.endMidi; midi += 1)
    if (!isBlack(midi)) whites += 1
  return whites
}

function drawLanes({ context, width, line, whites }: Plan): void {
  context.lineWidth = 1.25
  context.strokeStyle = TONES.lane
  context.beginPath()
  for (let lane = 1; lane < whites; lane += 1) {
    const x = (lane * width) / whites
    context.moveTo(x, 0)
    context.lineTo(x, line)
  }
  context.stroke()
  context.strokeStyle = TONES.line
  context.beginPath()
  context.moveTo(0, line)
  context.lineTo(width, line)
  context.stroke()
}

/** The notes of this moment: those on their way, and those still held. */
function blocksOf(scene: FallScene, plan: Plan): Block[] {
  const { beat, beatsAhead, isLeft } = scene
  const { line, perBeat } = plan
  const blocks: Block[] = []
  for (const note of scene.notes) {
    if (note.startBeat > beat + beatsAhead) break
    const end = note.startBeat + note.duration
    if (note.startBeat < beat - LOOK_BACK_BEATS || end <= beat) continue
    const bottom = line - Math.max(0, note.startBeat - beat) * perBeat
    blocks.push({
      note,
      bottom,
      top: Math.min(bottom - 6, line - (end - beat) * perBeat),
      tone: isLeft(note) ? TONES.left : TONES.right,
      sounding: note.startBeat <= beat,
    })
  }
  return blocks
}

/** Off the screen's keys: a mark at the side the note lies on. */
function drawBeside(plan: Plan, block: Block, low: boolean): void {
  const { context, width } = plan
  context.fillStyle = block.tone
  context.globalAlpha = 0.7
  context.fillRect(low ? 0 : width - 4, block.top, 4, block.bottom - block.top)
  context.globalAlpha = 1
}

function drawTick(
  context: CanvasRenderingContext2D,
  centre: number,
  y: number,
  size: number,
): void {
  context.strokeStyle = '#0d1117'
  context.lineWidth = 2
  context.beginPath()
  context.moveTo(centre - size / 2, y)
  context.lineTo(centre - size / 8, y + size / 3)
  context.lineTo(centre + size / 2, y - size / 3)
  context.stroke()
}

function drawNote(
  plan: Plan,
  block: Block,
  keys: PianoKeyWindow,
  mark: NoteMark | undefined,
): void {
  const { context, width, whites } = plan
  const { note, top, bottom, tone } = block
  const centre = ((keyCenterPercent(note.midi, keys) ?? 0) / 100) * width
  const wide = (width / whites) * (isBlack(note.midi) ? 0.54 : 0.74)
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
    context.lineWidth = 1.25
    context.globalAlpha = 0.6
    context.stroke()
  } else {
    context.fillStyle = tone
    context.globalAlpha = block.sounding || mark === 'landed' ? 1 : 0.82
    context.fill()
  }
  context.globalAlpha = 1
  if (mark === 'landed' && bottom - top >= 14)
    drawTick(context, centre, bottom - 9, Math.min(10, wide * 0.5))
}

export function drawFall(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: FallScene,
): void {
  const { keys } = scene
  const line = height - 2
  const plan: Plan = {
    context,
    width,
    line,
    perBeat: line / scene.beatsAhead,
    whites: whiteKeys(keys),
  }
  context.clearRect(0, 0, width, height)
  drawLanes(plan)
  for (const block of blocksOf(scene, plan)) {
    const { note } = block
    if (isInKeyWindow(note.midi, keys))
      drawNote(plan, block, keys, scene.markOf(note.id))
    else drawBeside(plan, block, note.midi < keys.startMidi)
  }
}
