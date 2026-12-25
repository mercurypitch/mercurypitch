// ============================================================
// Chord marks: the chords asked for, held against what rings
// ============================================================
//
// A chord needs a strum in its time and, once the strum has settled, a sound
// that fits it (chord-fit.ts). It lands or is missed as one, with all its
// notes: nobody can say which of six strings was the one that failed.

import type { ScoreNote } from '../run/room-score'
import { fitOf, FITS, octaveFor } from './chord-fit'
import type { Stroke } from './strokes'

export interface ChordMarks {
  /** Something was struck, in seconds on the stretch's clock. */
  struck(at: number): void
  /** Whether a chord is waiting for a sound that began by `at`. */
  waits(at: number): boolean
  /** What rings at `at`. */
  heard(at: number, octave: Float64Array): void
  /** Time has come this far: what is over by then was missed. */
  pass(at: number): void
}

export interface ChordMarksOptions {
  readonly chords: readonly Stroke[]
  /** Every stroke's time, chords and single notes, in order. */
  readonly strokes: readonly number[]
  readonly secondsOf: (beat: number) => number
  /** How early and how late a strum may be, in seconds. */
  readonly early: number
  readonly late: number
  readonly onMark: (
    notes: readonly ScoreNote[],
    mark: 'landed' | 'missed',
  ) => void
}

/** A strum has settled, and is not yet the next one: seconds after it. */
const SETTLED_S = 0.15
const SPENT_S = 0.36

interface Open {
  readonly at: number
  readonly notes: readonly ScoreNote[]
  readonly asked: Float64Array
}

export function createChordMarks(options: ChordMarksOptions): ChordMarks {
  const { strokes, early, late } = options
  const chords: Open[] = options.chords.map((stroke) => ({
    at: options.secondsOf(stroke.startBeat),
    notes: stroke.notes,
    asked: octaveFor(stroke.notes.map(({ midi }) => midi)),
  }))
  const landed = new Set<Open>()
  let first = 0
  let strums: number[] = []

  /** The stroke a strum was meant for is the one nearest to it. */
  const meant = (strum: number, chord: Open): boolean => {
    if (strum < chord.at - early || strum > chord.at + late) return false
    const off = Math.abs(strum - chord.at)
    return !strokes.some((other) => Math.abs(strum - other) < off - 1e-6)
  }
  const waiting = (at: number): Open[] => {
    const ringing = strums.filter(
      (strum) => at - strum >= SETTLED_S && at - strum <= SPENT_S,
    )
    if (ringing.length === 0) return []
    const open: Open[] = []
    for (let index = first; index < chords.length; index += 1) {
      const chord = chords[index]!
      if (chord.at - early > at) break
      if (!landed.has(chord) && ringing.some((strum) => meant(strum, chord)))
        open.push(chord)
    }
    return open
  }

  return {
    struck(at) {
      strums = [...strums.filter((strum) => at - strum <= SPENT_S * 2), at]
    },
    waits: (at) => waiting(at).length > 0,
    heard(at, octave) {
      for (const chord of waiting(at)) {
        if (fitOf(octave, chord.asked) < FITS) continue
        landed.add(chord)
        options.onMark(chord.notes, 'landed')
      }
    },
    pass(at) {
      while (first < chords.length) {
        const chord = chords[first]!
        if (chord.at + late + SPENT_S > at) return
        if (!landed.delete(chord)) options.onMark(chord.notes, 'missed')
        first += 1
      }
    },
  }
}
