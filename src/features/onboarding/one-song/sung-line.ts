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
/** How finely a held note is looked at. */
const LOOK_SEC = 0.03
/** What is off the left edge of the widest lane is forgotten. */
const KEPT_SEC = 30

/** The lane from its lowest note to its highest, with a semitone around. */
const LOWEST = Math.min(...NOTES.map((note) => note.midi)) - 1
const HIGHEST = Math.max(...NOTES.map((note) => note.midi)) + 1

/**
 * `midi` in an octave that is on the lane: a low voice sings the same melody
 * an octave down, and its line belongs on the same notes. Where the lane has
 * room for it twice it is the octave of the note that it holds, or else the
 * one it was in (`before`): a tone that is held must not jump because the
 * song moved.
 */
function foldToLane(
  midi: number,
  clock: number,
  before: number | null,
): number {
  const low = midi + 12 * Math.ceil((LOWEST - midi) / 12)
  const high = low + 12
  if (high > HIGHEST) return low
  const isNearer = (to: number): boolean =>
    Math.abs(high - to) < Math.abs(low - to)
  const target = noteNear(wrap(clock)).midi
  const nearest = isNearer(target) ? high : low
  const isOnNote = Math.abs(nearest - target) <= NEAR_SEMITONES
  if (isOnNote || before === null) return nearest
  return isNearer(before) ? high : low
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

function countNotes(from: number, to: number, holds: Holds): number {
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
    return held >= note.length * HELD_SHARE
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
      const before = pitches.at(-1) ?? null
      pitches.push(midi === null ? null : foldToLane(midi, clock, before))
      if (clocks[0] > clock - KEPT_SEC * 2) return
      const old = clocks.findIndex((one) => one > clock - KEPT_SEC)
      clocks.splice(0, old)
      pitches.splice(0, old)
    },
    notesIn: (from, to) =>
      countNotes(from, to, (clock, midi) => {
        const sung = at(clock)
        return sung !== null && Math.abs(sung - midi) <= NEAR_SEMITONES
      }),
  }
}

export interface ExampleLine extends Pick<SungLine, 'at'> {
  start: (clock: number) => void
  stop: (clock: number) => void
}

/** The example voice's line: there while it sang. */
export function createExampleLine(): ExampleLine {
  const takes: Array<{ from: number; to: number }> = []
  const stop = (clock: number): void => {
    const last = takes.at(-1)
    if (last !== undefined) last.to = Math.min(last.to, clock)
  }
  const sangAt = (clock: number): boolean =>
    takes.some((take) => clock >= take.from && clock < take.to)
  return {
    start: (clock) => {
      stop(clock)
      takes.push({ from: clock, to: Number.POSITIVE_INFINITY })
    },
    stop,
    at: (clock) => (sangAt(clock) ? examplePitch(wrap(clock)) : null),
  }
}
