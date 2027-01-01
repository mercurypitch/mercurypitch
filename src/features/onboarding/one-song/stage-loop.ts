// ============================================================
// One song: the canvas, once a frame
// ============================================================
//
// One canvas lies over the rooms' pictures. In a room it draws that room's
// scene. Between two rooms the notes fly: each note leaves the place it had,
// wherever it was at that moment, and lands on its place in the next room, so
// the song on screen is never cut, as the sound is not.

import type { Look } from './canvas-ink'
import { clamp, drawNote, easeInOut, freshLook, mix, mixTone, } from './canvas-ink'
import type { Layout } from './geometry'
import type { CanvasWords, PlayState } from './play-state'
import type { RoomId } from './rooms'
import { drums } from './scenes/drums'
import { guitar } from './scenes/guitar'
import { karaoke } from './scenes/karaoke'
import { party } from './scenes/party'
import { clearTitle, piano } from './scenes/piano'
import type { Drawing, Moment, Scene } from './scenes/scene'
import { sing } from './scenes/sing'
import { yours } from './scenes/yours'
import { NOTES } from './song'

const SCENES: Readonly<Record<RoomId, Scene>> = {
  sing,
  karaoke,
  piano,
  guitar,
  drums,
  party,
  yours,
}

/** The picture gives way where a small window has no room for it. The
 *  instruments always have: they are what is played. */
const hasRoom = ({ shows }: Layout, room: RoomId): boolean =>
  room in shows ? shows[room as keyof Layout['shows']] : true

/** How long the notes fly from room to room, seconds. */
export const FLIGHT_SEC = 0.9

/** The notes leave one after the other, this far apart in the flight. */
const STAGGER = 0.0145

interface Flying {
  look: Look
  /** Where the note was when the rooms changed; null if it was not drawn. */
  from: Look | null
}

export interface StageFrame extends Moment {
  ctx: CanvasRenderingContext2D
  layout: Layout
  play: PlayState
  words: CanvasWords
  /** Seconds that always run: the song may be held, the rooms are not. */
  time: number
}

export interface StageLoop {
  /** Move on to a room: the notes set off from where they are. */
  enter: (room: RoomId, time: number) => void
  draw: (frame: StageFrame) => void
}

function fly(note: Flying, index: number, share: number, tall: boolean): void {
  const { look, from } = note
  if (from === null) return
  const at = easeInOut(clamp(share * 1.34 - index * STAGGER))
  const arc = Math.sin(at * Math.PI)
  const up = index % 2 === 1
  const rise = arc * (tall ? 34 : 60) * (up ? 1 : -0.6)
  look.x = mix(from.x, look.x, at)
  look.y = mix(from.y, look.y, at) - rise
  const radius = Math.min(look.radius, look.w / 2, look.h / 2)
  const was = Math.min(from.radius, from.w / 2, from.h / 2)
  look.w = mix(from.w, look.w, at)
  look.h = mix(from.h, look.h, at)
  look.radius = mix(was, radius, at)
  look.turn = arc * 0.5 * (up ? 1 : -1)
  look.alpha = mix(from.alpha, look.alpha, at)
  look.glow = mix(from.glow, look.glow, at) + arc * 0.8
  look.tone = mixTone(from.tone, look.tone, at)
  if (at < 0.6) look.textAlpha = 0
}

export function createStageLoop(): StageLoop {
  const notes: Flying[] = NOTES.map(() => ({ look: freshLook(), from: null }))
  let room: RoomId | null = null
  let before: RoomId | null = null
  let enteredAt = Number.NEGATIVE_INFINITY

  const enter = (next: RoomId, time: number): void => {
    for (const note of notes) {
      note.from = room === null ? null : { ...note.look }
    }
    before = room === next ? null : room
    room = next
    enteredAt = time
  }

  /** The room that is left, fading out behind the flight. */
  const drawBefore = (frame: StageFrame, share: number): void => {
    if (before === null || share >= 1) return
    if (!hasRoom(frame.layout, before)) return
    const drawing: Drawing = { ...frame, alpha: clamp(1 - share * 2.6) }
    SCENES[before].under?.(drawing)
    if (before === 'piano') SCENES.piano.over?.(drawing)
  }

  const draw = (frame: StageFrame): void => {
    if (room === null || !hasRoom(frame.layout, room)) return
    const { ctx, layout } = frame
    const share = frame.still ? 1 : clamp((frame.time - enteredAt) / FLIGHT_SEC)
    const scene = SCENES[room]
    const drawing: Drawing = { ...frame, alpha: clamp((share - 0.3) / 0.5) }
    drawBefore(frame, share)
    scene.under?.(drawing)
    const onTv = room === 'party' && share >= 1
    if (onTv) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(layout.tv.x, layout.tv.y, layout.tv.w, layout.tv.h)
      ctx.clip()
    }
    notes.forEach((note, index) => {
      scene.place(NOTES[index], frame, layout, note.look)
      if (share < 1) fly(note, index, share, layout.shape === 'tall')
      drawNote(ctx, note.look)
    })
    if (onTv) ctx.restore()
    if (room === 'piano' && share >= 1) clearTitle(ctx, layout)
    scene.over?.(drawing)
  }

  return { enter, draw }
}

/** A canvas at the screen's own sharpness, up to twice: wiped and ready. */
export function readyCanvas(
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
): CanvasRenderingContext2D | null {
  const sharp = Math.min(2, window.devicePixelRatio || 1)
  const wide = Math.round(w * sharp)
  const high = Math.round(h * sharp)
  if (canvas.width !== wide || canvas.height !== high) {
    canvas.width = wide
    canvas.height = high
  }
  const ctx = canvas.getContext('2d')
  if (ctx === null) return null
  ctx.setTransform(sharp, 0, 0, sharp, 0, 0)
  ctx.clearRect(0, 0, w, h)
  return ctx
}
