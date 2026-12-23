// ============================================================
// Party voice judge — a singer's pitch against the song's notes
// ============================================================
//
// The phone hears the voice, and the voice answers what came out of the TV a
// moment earlier: the TV's own delay, a soundbar's, the room, the phone. That
// adds up to anything from a tenth of a second to more than half of one, and
// nobody is going to calibrate it at a party. So the singer is judged at several delays at once,
// by the app's own rules (pitch-compare-engine.ts), and the delay at which the
// voice is on the notes the most is the one that counts.
//
// The score is the share of notes hit, half a note in tune being enough. A
// note the phone heard nobody sing is a miss. On the example songs a made-up
// voice that sings well gets 90 to 100, a shaky one 50 to 60, talking 5.

import { createPitchCompareEngine, foldCentsToOctave, } from '@/lib/pitch-compare-engine'
import type { TvStageNote, TvStageReading } from '@/lib/tv-stage/protocol'

/** The delays tried, in seconds. */
const LAGS = Array.from({ length: 18 }, (_, n) => n * 0.04)
/** What a TV and a phone in one room come to, until the voice says otherwise. */
const USUAL_LAG = LAGS.indexOf(0.16)
/** Another delay takes over once it fits this much better. */
const CLEARLY_BETTER = 1.03
/** Two seconds or so on the notes, before a delay may take over. */
const MIN_ON_NOTE = 60
/** A semitone either way: a party, not an exam. */
const TOLERANCE_CENTS = 100
/** Shorter notes go by too fast to judge anyone at a party by. */
const SHORTEST_NOTE_MS = 250
/** Below this many notes the share jumps about too much to show. */
const MIN_NOTES = 5

const hertz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)

/** Where a voice this many cents off is drawn. The stage lights a voice within
 * 50 cents of the note, and here 100 count: up to there it is drawn half as
 * far off, so what lights up is what scores. From 200 on it is left alone. */
function drawnOff(cents: number): number {
  const off = Math.abs(cents)
  if (off >= 2 * TOLERANCE_CENTS) return cents
  const drawn =
    off <= TOLERANCE_CENTS
      ? off / 2
      : TOLERANCE_CENTS / 2 + (off - TOLERANCE_CENTS) * 1.5
  return Math.sign(cents) * drawn
}

export interface VoiceJudge {
  /** The pitch heard when the song was at `position` seconds, 0 for none. */
  hear(position: number, midi: number): void
  /** The singer's pitch since the last call, at the times it was sung for. */
  takeTrail(): TvStageReading[]
  /** The notes hit so far, 0 to 100, or null before there is much to judge. */
  score(): number | null
  /** The delay in use, in seconds. */
  lag(): number
}

export function createVoiceJudge(notes: readonly TvStageNote[]): VoiceJudge {
  const inOrder = [...notes].sort((a, b) => a.t0 - b.t0)
  const tries = LAGS.map((lag) => ({
    lag,
    /** Readings on the note. Unlike the engine's points these count from a
     * note's first moment, where a wrong delay shows. */
    onNote: 0,
    /** The note at or before the last position judged. */
    at: 0,
    engine: createPitchCompareEngine({
      toleranceCents: TOLERANCE_CENTS,
      minNoteMs: SHORTEST_NOTE_MS,
    }),
  }))
  let best = tries[USUAL_LAG]
  const drawnFrom = { at: 0 }
  let trail: TvStageReading[] = []
  let trailEnd = 0
  let voiced = false

  function noteAt(from: { at: number }, time: number): number {
    if (inOrder.length === 0) return 0
    if (time < inOrder[from.at].t0) from.at = 0
    while (from.at + 1 < inOrder.length && inOrder[from.at + 1].t0 <= time)
      from.at += 1
    const note = inOrder[from.at]
    return time >= note.t0 && time < note.t1 ? note.midi : 0
  }

  return {
    hear(position, midi) {
      voiced = voiced || midi > 0
      for (const one of tries) {
        const time = position - one.lag
        if (time < 0) continue
        const note = noteAt(one, time)
        one.engine.push(
          time,
          note > 0 ? hertz(note) : 0,
          midi > 0 ? hertz(midi) : 0,
        )
        if (note === 0 || midi === 0) continue
        const off = foldCentsToOctave((midi - note) * 100)
        if (Math.abs(off) <= TOLERANCE_CENTS) one.onNote += 1
      }
      for (const one of tries)
        if (
          one.onNote >= MIN_ON_NOTE &&
          one.onNote > best.onNote * CLEARLY_BETTER
        )
          best = one
      // A longer delay taking over mustn't draw the voice back over itself.
      const sungFor = position - best.lag
      if (midi === 0 || sungFor <= trailEnd) return
      trailEnd = sungFor
      const note = noteAt(drawnFrom, sungFor)
      const off = foldCentsToOctave((midi - note) * 100)
      trail.push([sungFor, note === 0 ? midi : note + drawnOff(off) / 100])
    },
    takeTrail() {
      const taken = trail
      trail = []
      return taken
    },
    score() {
      if (!voiced) return null
      const { notesTotal, notesHit } = best.engine.noteStats()
      return notesTotal < MIN_NOTES
        ? null
        : Math.round((notesHit / notesTotal) * 100)
    },
    lag: () => best.lag,
  }
}
