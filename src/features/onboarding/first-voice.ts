// ============================================================
// First Light: has somebody started singing? (pure)
// ============================================================
//
// What starts the web's first take by itself. The room is measured while the
// microphone wakes, before the screen asks anybody to sing (voice-session.ts
// `probe`), and either of these is a singer:
//
//   over the room   a voice well over it, at once. Talk in the room, or a
//                   television, is a voice with a pitch, and it is not one.
//   a note held     for HELD_SEC, however loud the room was: what was
//                   measured may have been the singer, already singing. Talk
//                   never stays on a note that long.
//
// The first alone, learned from the first 0.6 s of the wait itself, was the
// old rule. By then the screen had said "sing", so it learned the singer's
// own voice, and a soft one never got over it.

import { AUDIBLE_RMS, lastVoice, voiceRuns } from '@/lib/heard-voice'
import type { PitchFrame } from '@/lib/pitch-f0-stream'

/** A voice clears the room by this much, as a ratio of RMS levels. */
const ROOM_HEADROOM = 3.5

/** It never has to be louder than this, whatever the room measured. */
export const LOUD_RMS = 0.03

/** One note held this long is a singer, over the room or not, s. */
export const HELD_SEC = 1

/** How far back the wait keeps what it hears, s: room for a held note. */
export const WAIT_SEC = 2

/**
 * Somebody is singing now, from the newest `frames` of the wait (oldest
 * first). `room` is the loudest the room was before anybody was asked to
 * sing, as an RMS level.
 */
export function startedSinging(
  frames: readonly PitchFrame[],
  room: number,
): boolean {
  const newest = frames.at(-1)
  if (newest === undefined) return false
  const held = lastVoice(frames)
  if (held === null || held.to !== newest.t) return false
  if (held.heldSec >= HELD_SEC) return true
  const bar = Math.min(Math.max(AUDIBLE_RMS, room * ROOM_HEADROOM), LOUD_RMS)
  // What is under the bar is the room: silence, as far as a voice over it goes.
  const overIt = frames.map((frame) =>
    frame.rms >= bar ? frame : { ...frame, f0: 0 },
  )
  return voiceRuns(overIt).at(-1)?.to === newest.t
}
