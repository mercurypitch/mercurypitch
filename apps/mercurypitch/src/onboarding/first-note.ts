// ============================================================
// First note: reading one take from the frames the mic has given (pure)
// ============================================================
//
// The room kit hands over every frame since the take's window opened, and
// this says where the take stands. Pure and stateless, so a test feeds it
// frames and the screen asks it once a frame.
//
//   waiting  no voice now. `hint` once Merc has something useful to say: a
//            note let go of too soon, or HINT_SEC of nothing he can use
//   taking   the singer is singing; `progress` is how much of it is in
//   done     the note, named from a settled reading (settledNote)
//   quiet    QUIET_SEC with no voice: the mic goes back
//
// IF IT IS DRAWN, IT COUNTS (heard-voice.ts). The lane draws a voice by the
// same rule that starts a take here, so nobody watches their own line and is
// told nothing was heard.
//
// A take is over when the note has been held for HOLD_SEC, wherever in the
// singing that was: a scoop up to the note is not part of the hold, and a
// voice that moved on is read from where it is now. A singer who lets go
// sooner is named too, from SHORT_HOLD_SEC up. And a voice that never sits
// still is named after VOICE_ENOUGH_SEC of singing, by its middle value
// (settled-note.ts), because a beginner's first note wavers, and being asked
// to sing it again is the worse answer.

import type { SettledNote } from '@/features/onboarding/settled-note'
import { settledNote } from '@/features/onboarding/settled-note'
import type { LastVoice } from '@/lib/heard-voice'
import { lastVoice, VOICE_GAP_SEC } from '@/lib/heard-voice'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import { median } from '@/lib/pitch-measurements/f0'

/** A note held this long is named, s. */
export const HOLD_SEC = 1
/** A note let go of is named too, held this long, s. */
export const SHORT_HOLD_SEC = 0.5
/** A voice that will not settle is named after this much of it, s. */
export const VOICE_ENOUGH_SEC = 2.5
/** Nothing to go on for this long, and Merc says something else, s. */
export const HINT_SEC = 5
/** No voice for this long, and the mic goes back, s. */
export const QUIET_SEC = 30

/** Just now: what a hint listens back over, and a tap can still finish, s. */
export const RECENT_SEC = 2
/** A room louder than this has something in it, as an RMS level. */
export const FAINT_RMS = 0.003

export type TakeHint =
  /** A note let go of too soon. */
  | 'longer'
  /** Sound, and no note in it: too far away, or a noisy room. */
  | 'closer'
  /** Silence: an easier thing to ask for. */
  | 'easier'

export type TakeReading =
  | { readonly kind: 'waiting'; readonly hint: TakeHint | null }
  | {
      readonly kind: 'taking'
      /** How much of the take is in, 0..1. */
      readonly progress: number
    }
  | { readonly kind: 'done'; readonly note: SettledNote }
  | { readonly kind: 'quiet' }

/** The note a voice held: from the hold itself, or from all of it. */
function nameOf(voice: LastVoice): SettledNote | null {
  const held = voice.heldSec >= SHORT_HOLD_SEC ? settledNote(voice.held) : null
  return held ?? settledNote(voice.frames)
}

/** Something has been sounding lately: a singer too far off, or the room. */
function soundLately(frames: readonly PitchFrame[], newest: number): boolean {
  const levels = frames
    .filter((frame) => frame.t >= newest - RECENT_SEC)
    .map((frame) => frame.rms)
  return levels.length > 0 && median(levels) >= FAINT_RMS
}

/** Where a take stands, from every frame since its window opened (oldest first). */
export function readTake(frames: readonly PitchFrame[]): TakeReading {
  const newest = frames.length === 0 ? 0 : frames[frames.length - 1].t
  const voice = lastVoice(frames)
  if (voice !== null) {
    const singing = newest - voice.to <= VOICE_GAP_SEC
    const progress = Math.max(
      voice.heldSec / HOLD_SEC,
      voice.voiceSec / VOICE_ENOUGH_SEC,
    )
    if (progress >= 1 || (!singing && voice.heldSec >= SHORT_HOLD_SEC)) {
      // Null only with too few frames to read: a slow screen, which gets
      // more of them while the singer goes on.
      const note = nameOf(voice)
      if (note !== null) return { kind: 'done', note }
    }
    if (singing) return { kind: 'taking', progress: Math.min(1, progress) }
  }

  const silence = newest - (voice?.to ?? 0)
  if (silence >= QUIET_SEC) return { kind: 'quiet' }
  if (silence >= HINT_SEC) {
    const hint = soundLately(frames, newest) ? 'closer' : 'easier'
    return { kind: 'waiting', hint }
  }
  return { kind: 'waiting', hint: voice === null ? null : 'longer' }
}

/**
 * The note the singer has given so far, for a tap on the mic while they
 * sing, or as they stop: a tap finishes a note there is enough of, and never
 * throws it away. Null when there is none to name yet, or it is long over:
 * that tap is to stop.
 */
export function noteSoFar(frames: readonly PitchFrame[]): SettledNote | null {
  const voice = lastVoice(frames)
  if (voice === null || voice.voiceSec < SHORT_HOLD_SEC) return null
  if (frames[frames.length - 1].t - voice.to > RECENT_SEC) return null
  return nameOf(voice)
}
