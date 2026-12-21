// ============================================================
// Heard voice: which of the mic's frames are a singer (pure)
// ============================================================
//
// One rule, for whatever draws a voice and whatever waits for one: IF IT IS
// DRAWN, IT COUNTS. The onboarding's first note drew the voice by one rule
// and began its take by another, a loudness bar learned from the first 0.6 s
// on the mic. Somebody already singing as the mic opened set that bar with
// their own voice: their line filled the chart, and the take never began
// (TestFlight 0.8.61, reproduced at 0.02 RMS for 14 seconds).
//
// A frame is heard when it has a pitch, the detector is sure of it, and it is
// louder than a quiet room. A voice is a run of heard frames, short gaps and
// all, too long to be a click. Nothing is learned from the room, so nothing
// the singer does before it can turn it against them.
//
// Talk in the room is a voice too. What it is not is a note held: `lastVoice`
// says how long a voice has stayed on the note it is on now, and whoever
// waits for a singer waits for that.
//
// What it does not do: tell a steady hum from a held note. A hum with a clear
// pitch, louder than AUDIBLE_RMS, is drawn, and so it counts.

import type { PitchFrame } from './pitch-f0-stream'
import { CONF_MIN, median } from './pitch-measurements/f0'
import { freqToMidiFloat } from './pitch-pipeline/log-pitch'

/** Quieter than this is the room, not the singer, as an RMS level. */
export const AUDIBLE_RMS = 0.006
/** A silence longer than this ends a run of voice, s. A consonant is shorter. */
export const VOICE_GAP_SEC = 0.25
/** A run shorter than this is a click or a knock, not a voice, s. */
export const VOICE_MIN_SEC = 0.15
/** How far a held note may stray either side of where it is now, cents. */
export const HOLD_CENTS = 100
/** Off the note for less than this is a slip, not a new note, s. */
export const SLIP_SEC = 0.12

/** Where the voice is now: the middle of its last quarter second. */
const NOW_SEC = 0.25
/** At least this many frames of it, on a screen that draws few. */
const NOW_FRAMES = 3

/** A frame with a voice in it: pitched, sure of it, and loud enough. */
export function heardFrame(frame: PitchFrame): boolean {
  return frame.f0 > 0 && frame.conf >= CONF_MIN && frame.rms >= AUDIBLE_RMS
}

/** One run of voice in a window's frames. */
export interface VoiceRun {
  /** Its first and last heard frames, as places in the window's frames. */
  readonly first: number
  readonly last: number
  /** When those two were, s on the frames' clock. */
  readonly from: number
  readonly to: number
}

/**
 * The voices in a window's frames, oldest first. A run ends on a silence that
 * was heard as one: frames read, with no voice in them, for VOICE_GAP_SEC. A
 * gap with no frames in it at all is the screen, slow or away, and says
 * nothing about the singer.
 */
export function voiceRuns(frames: readonly PitchFrame[]): VoiceRun[] {
  const runs: VoiceRun[] = []
  let first = -1
  let last = -1
  const close = (): void => {
    if (first < 0) return
    const from = frames[first].t
    const to = frames[last].t
    if (to - from >= VOICE_MIN_SEC) runs.push({ first, last, from, to })
    first = -1
  }
  for (let i = 0; i < frames.length; i++) {
    if (!heardFrame(frames[i])) continue
    // Frames read since the last voice, with none in them, for too long.
    if (
      first >= 0 &&
      i - last > 1 &&
      frames[i].t - frames[last].t > VOICE_GAP_SEC
    ) {
      close()
    }
    if (first < 0) first = i
    last = i
  }
  close()
  return runs
}

/** The last voice in a window, and the note it ends on. */
export interface LastVoice {
  readonly frames: readonly PitchFrame[]
  /** The end of it that stayed on one note. */
  readonly held: readonly PitchFrame[]
  readonly heldSec: number
  readonly voiceSec: number
  /** Its last heard frame, s. */
  readonly to: number
}

/**
 * Where the note a voice ends on began: from there it stayed within
 * HOLD_CENTS of where it is now, but for slips.
 */
function heldFrom(voice: readonly PitchFrame[]): number {
  const end = voice.length - 1
  const now: number[] = []
  for (let i = end; i >= 0; i--) {
    if (voice[end].t - voice[i].t > NOW_SEC && now.length >= NOW_FRAMES) break
    if (heardFrame(voice[i])) now.push(freqToMidiFloat(voice[i].f0))
  }
  const note = median(now)
  let from = end
  for (let i = end; i >= 0; i--) {
    if (!heardFrame(voice[i])) continue
    const cents = Math.abs(freqToMidiFloat(voice[i].f0) - note) * 100
    if (cents <= HOLD_CENTS) from = i
    else if (voice[from].t - voice[i].t > SLIP_SEC) break
  }
  return from
}

/** The last voice in a window's frames (oldest first), or null with none. */
export function lastVoice(frames: readonly PitchFrame[]): LastVoice | null {
  const run = voiceRuns(frames).at(-1)
  if (run === undefined) return null
  const voice = frames.slice(run.first, run.last + 1)
  const held = voice.slice(heldFrom(voice))
  return {
    frames: voice,
    held,
    heldSec: run.to - held[0].t,
    voiceSec: run.to - run.from,
    to: run.to,
  }
}
