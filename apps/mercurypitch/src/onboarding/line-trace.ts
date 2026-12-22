// ============================================================
// The singer's voice over the line: the frames heard, as points to draw
// ============================================================
//
// Read off the capture once a screen frame, each frame once. What is drawn
// is what counts (heard-voice.ts), folded to the octave of the note it is
// sung against, since the score is octave-agnostic too. It starts a moment
// before the first note, never in the count: the mic hears the count's tones
// (line-count.ts), and they are not the singer's.

import type { Accessor } from 'solid-js'
import { createSignal } from 'solid-js'
import { heardFrame } from '@/lib/heard-voice'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import { midiOf } from './note-lane'
import type { TimedNote } from './sung-line'

/** The voice is drawn from this long before the first note, s. */
export const EARLY_SEC = 0.25
/** The voice comes back after this long without it as a new stroke, s. */
const STROKE_GAP_SEC = 0.15
/** A point is drawn at most this often, s. */
const POINT_EVERY_SEC = 0.03

/** A point of the voice drawn: its time on the line's own clock and its note. */
export interface TracePoint {
  /** Seconds from the line's first note. */
  readonly at: number
  /** The note, folded to the octave of the note it is sung against. */
  readonly midi: number
  /** The voice was gone before it: a new stroke starts here. */
  readonly fresh: boolean
}

export interface LineTrace {
  readonly points: Accessor<readonly TracePoint[]>
  /** The capture's frames since the window opened, against the line's notes. */
  readonly follow: (
    frames: readonly PitchFrame[],
    notes: readonly TimedNote[],
  ) => void
  /** Nothing drawn, for a new window. */
  readonly clear: () => void
}

/** A voice folded to the octave of `target`. */
const foldNear = (midi: number, target: number): number =>
  midi + 12 * Math.round((target - midi) / 12)

/** The note sounding at `t`, or the nearest in time. */
function noteNear(notes: readonly TimedNote[], t: number): TimedNote {
  let best = notes[0]
  let gap = Number.POSITIVE_INFINITY
  for (const note of notes) {
    const away = t < note.from ? note.from - t : t >= note.to ? t - note.to : 0
    if (away < gap) {
      best = note
      gap = away
    }
  }
  return best
}

export function createLineTrace(): LineTrace {
  const [points, setPoints] = createSignal<readonly TracePoint[]>([])
  /** The frames read so far. */
  let read = 0
  let last: TracePoint | null = null
  let heardAt = Number.NEGATIVE_INFINITY

  return {
    points,
    follow: (frames, notes) => {
      const added: TracePoint[] = []
      const start = notes[0].from
      for (; read < frames.length; read++) {
        const frame = frames[read]
        if (frame.t < start - EARLY_SEC || !heardFrame(frame)) continue
        const fresh = frame.t - heardAt > STROKE_GAP_SEC
        heardAt = frame.t
        const at = frame.t - start
        if (!fresh && last !== null && at - last.at < POINT_EVERY_SEC) continue
        last = {
          at,
          midi: foldNear(midiOf(frame.f0), noteNear(notes, frame.t).midi),
          fresh,
        }
        added.push(last)
      }
      if (added.length > 0) setPoints((now) => [...now, ...added])
    },
    clear: () => {
      read = 0
      last = null
      heardAt = Number.NEGATIVE_INFINITY
      setPoints([])
    },
  }
}
