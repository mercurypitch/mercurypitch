// ============================================================
// One song: the line a voice leaves, and the notes it held (pure)
// ============================================================
//
// Two voices can draw it: the visitor's, as the microphone hears it, and the
// example voice, which sings whenever the button is held. Both answer the
// same two questions: what pitch was sung at a moment, and how many notes of
// the melody were held since.

import type { SongNote } from './song'
import { examplePitch, LOOP_SEC, noteNear, NOTES, wrap } from './song'

export interface SungLine {
  at: (clock: number) => number | null
  /** How many notes were held between two moments. */
  notesIn: (from: number, to: number) => number
}

/** A note counts when this much of it was held: the visitor's own voice. */
const HELD_SHARE = 0.4
/** And when it is this near, in semitones: no one tunes before they sing. */
const NEAR_SEMITONES = 0.9
/** The example voice is always in tune; there the time alone counts. */
const EXAMPLE_SHARE = 0.6
/** How finely a held note is looked at. */
const LOOK_SEC = 0.03
/** What is off the left edge of the widest lane is forgotten. */
const KEPT_SEC = 30

/**
 * The octave of `midi` nearest to what is being sung: a low voice sings the
 * same melody an octave down, and its line belongs on the same notes.
 */
export function foldToNote(midi: number, clock: number): number {
  const target = noteNear(wrap(clock)).midi
  return midi - 12 * Math.round((midi - target) / 12)
}

type Holds = (clock: number, midi: number) => boolean

/** How long a pitch was held between two moments, seconds. */
function heldFor(from: number, to: number, midi: number, holds: Holds): number {
  let held = 0
  for (let at = from; at < to; at += LOOK_SEC) {
    if (holds(at, midi)) held += LOOK_SEC
  }
  return held
}

function countNotes(
  from: number,
  to: number,
  share: number,
  holds: Holds,
): number {
  const first = Math.floor(from / LOOP_SEC) - 1
  const last = Math.floor(to / LOOP_SEC)
  const loops = Array.from({ length: last - first + 1 }, (_, n) => first + n)
  const wasHeld = (note: SongNote, loop: number): boolean => {
    const start = note.at + loop * LOOP_SEC
    const end = start + note.length
    const held = heldFor(
      Math.max(from, start),
      Math.min(to, end),
      note.midi,
      holds,
    )
    return held >= note.length * share
  }
  return loops.reduce(
    (count, loop) => count + NOTES.filter((note) => wasHeld(note, loop)).length,
    0,
  )
}

export interface VoiceLine extends SungLine {
  /** The pitch heard at a moment, or null for none. Moments only go up. */
  add: (clock: number, midi: number | null) => void
}

export function createVoiceLine(): VoiceLine {
  const clocks: number[] = []
  const pitches: Array<number | null> = []

  const at = (clock: number): number | null => {
    let low = 0
    let high = clocks.length - 1
    if (high < 0 || clock < clocks[0] || clock > clocks[high] + LOOK_SEC * 2) {
      return null
    }
    while (low < high) {
      const middle = Math.ceil((low + high) / 2)
      if (clocks[middle] <= clock) low = middle
      else high = middle - 1
    }
    return pitches[low]
  }

  return {
    at,
    add(clock, midi) {
      if (clock <= (clocks.at(-1) ?? Number.NEGATIVE_INFINITY)) return
      clocks.push(clock)
      pitches.push(midi === null ? null : foldToNote(midi, clock))
      if (clocks[0] > clock - KEPT_SEC * 2) return
      const old = clocks.findIndex((one) => one > clock - KEPT_SEC)
      clocks.splice(0, old)
      pitches.splice(0, old)
    },
    notesIn: (from, to) =>
      countNotes(from, to, HELD_SHARE, (clock, midi) => {
        const sung = at(clock)
        return sung !== null && Math.abs(sung - midi) <= NEAR_SEMITONES
      }),
  }
}

export interface ExampleLine extends SungLine {
  hold: (clock: number) => void
  letGo: (clock: number) => void
}

/** The example voice's line: there while the button was held. */
export function createExampleLine(): ExampleLine {
  const holds: Array<{ from: number; to: number }> = []
  const letGo = (clock: number): void => {
    const last = holds.at(-1)
    if (last !== undefined) last.to = Math.min(last.to, clock)
  }
  const heldAt = (clock: number): boolean =>
    holds.some((hold) => clock >= hold.from && clock < hold.to)
  return {
    hold: (clock) => {
      letGo(clock)
      holds.push({ from: clock, to: Number.POSITIVE_INFINITY })
    },
    letGo,
    at: (clock) => (heldAt(clock) ? examplePitch(wrap(clock)) : null),
    notesIn: (from, to) => countNotes(from, to, EXAMPLE_SHARE, heldAt),
  }
}
