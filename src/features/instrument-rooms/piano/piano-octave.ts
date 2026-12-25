// ============================================================
// Piano octave: which keys are on the screen
// ============================================================
//
// Watching, two octaves. As soon as the player touches a key, one: eight
// white keys, each 45 px wide on the narrowest phone, where the two octaves'
// fifteen are 24 (maff, 24 Dec 2026). The octave starts where the next notes
// lie, and it moves in a rest alone: never under a finger, and never while a
// note is on its way down to a key that is on the screen.

import type { PianoKeyWindow } from '@/features/piano-night/piano-key-window'
import { PIANO_FIRST_MIDI, PIANO_LAST_MIDI, } from '@/features/piano-night/piano-key-window'
import type { ScoreNote } from '../run/room-score'

/** Semitones from the first key on the screen to the last. */
export type KeySpan = 12 | 24 | 48

/** Two octaves to watch and one to play, and twice that where they fit. */
export const spanFor = (playing: boolean, width: number): KeySpan => {
  if (width >= WIDE_PX) return playing ? 24 : 48
  return playing ? 12 : 24
}

/** A tablet's width: an octave there has keys twice as wide as a finger. */
const WIDE_PX = 700
/** How far ahead the octave looks for the notes it should hold. */
const AHEAD_BEATS = 8
/** A rest long enough to move the keys in. */
export const REST_BEATS = 1

const firstC = Math.ceil(PIANO_FIRST_MIDI / 12) * 12
const lastStart = (span: KeySpan): number =>
  Math.floor((PIANO_LAST_MIDI - span) / 12) * 12

const within = (start: number, span: KeySpan): number =>
  Math.min(lastStart(span), Math.max(firstC, start))

export const keysFrom = (start: number, span: KeySpan): PianoKeyWindow => {
  const startMidi = within(start, span)
  return { startMidi, endMidi: startMidi + span }
}

/** The first note at or after this beat; notes are in order of their beats. */
export function firstFrom(notes: readonly ScoreNote[], beat: number): number {
  let low = 0
  let high = notes.length
  while (low < high) {
    const middle = (low + high) >> 1
    if (notes[middle]!.startBeat < beat) low = middle + 1
    else high = middle
  }
  return low
}

/**
 * The C the keys should start at from this beat on: the one that holds the
 * most of the notes ahead, and of two alike the one nearer to where the keys
 * are now.
 */
export function bestStart(
  notes: readonly ScoreNote[],
  beat: number,
  span: KeySpan,
  now: number | null,
): number {
  const ahead: ScoreNote[] = []
  for (let at = firstFrom(notes, beat); at < notes.length; at += 1) {
    const note = notes[at]!
    // Nothing for a while: then the first notes after the rest count.
    if (note.startBeat > beat + AHEAD_BEATS && ahead.length > 0) break
    if (ahead.length > 0 && note.startBeat > ahead[0]!.startBeat + AHEAD_BEATS)
      break
    ahead.push(note)
  }
  if (ahead.length === 0) return now ?? within(60, span)
  let best = now ?? within(60, span)
  let most = -1
  for (let start = firstC; start <= lastStart(span); start += 12) {
    const held = ahead.filter(
      ({ midi }) => midi >= start && midi <= start + span,
    ).length
    const nearer = now !== null && Math.abs(start - now) < Math.abs(best - now)
    if (held > most || (held === most && nearer)) {
      most = held
      best = start
    }
  }
  return best
}

/**
 * Nothing sounds and nothing falls onto the keys for a while: the keys may
 * move under nobody's finger.
 */
export function restsAt(notes: readonly ScoreNote[], beat: number): boolean {
  const next = notes[firstFrom(notes, beat)]
  if (next !== undefined && next.startBeat < beat + REST_BEATS) return false
  for (let at = firstFrom(notes, beat) - 1; at >= 0; at -= 1) {
    const note = notes[at]!
    if (note.startBeat + note.duration > beat) return false
    // A held note started a bar or two ago, not a page ago.
    if (note.startBeat < beat - 16) break
  }
  return true
}
