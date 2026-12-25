// ============================================================
// The made-up tab: 14,000 notes for the frame-rate screen to play
// ============================================================
//
// As long as the longest real tab the import was tried with (14,391 notes),
// and nobody's song: four bars worked out from arithmetic, moved up and down
// the neck. Each bar asks the renderer for something else a real tab asks
// for: a run in sixteenths, palm-muted power chords, six-note strums, and
// single notes that carry bends, slides and vibrato. One part holds them all,
// so it is denser than one part of a real file, which shares its notes out
// among a whole band.
//
// The same notes on every phone and on every run, so two readings compare.

import { midiToFrequency } from '@/lib/frequency-to-note'
import type { GuitarNoteNotation, GuitarTechnique, } from '@/lib/guitar/guitar-notation'
import type { GuitarNote } from '@/lib/guitar/guitar-synth'
import { midiToNoteNameOctave } from '@/lib/note-utils'

export const MADE_UP_NOTE_COUNT = 14_000
export const MADE_UP_BPM = 150
/** A guitar in standard tuning, the high E first, as the highway counts. */
export const OPEN_STRINGS: readonly number[] = [64, 59, 55, 50, 45, 40]

const BEATS_PER_BAR = 4
const PHRASE_BEATS = 4 * BEATS_PER_BAR
/** Where the hand sits, phrase by phrase. */
const POSITIONS = [0, 5, 7, 3, 10, 2] as const
/** The strum's shape, high string first, from the hand's position. */
const STRUM_FRETS = [0, 0, 1, 2, 2, 0] as const

export interface MadeUpTab {
  notes: readonly GuitarNote[]
  bars: number
}

interface Placed {
  string: number
  fret: number
  beat: number
  length: number
  techniques?: readonly GuitarTechnique[]
  chordLabel?: string
}

/** Sixteenths across the strings and back, every other pair hammered. */
function run(position: number): Placed[] {
  return Array.from({ length: 16 }, (_, step) => {
    const across = step < 8 ? step : 15 - step
    const fret = position + (step % 2 === 0 ? 1 : 3)
    return {
      string: 5 - Math.floor(across / 2),
      fret,
      beat: step / 4,
      length: 0.25,
      ...(step % 4 === 0
        ? { techniques: [{ kind: 'hammer-on' as const, toFret: position + 3 }] }
        : {}),
    }
  })
}

/** Eighths of three strings, muted with the palm. */
function powerChords(position: number): Placed[] {
  return Array.from({ length: 8 }, (_, step) => {
    const fret = position + (step < 4 ? 1 : 3)
    return [5, 4, 3].map((string) => ({
      string,
      fret: string === 5 ? fret : fret + 2,
      beat: BEATS_PER_BAR + step / 2,
      length: 0.5,
      techniques: [{ kind: 'palm-mute' as const }],
    }))
  }).flat()
}

/** Four strums across all six strings, each with its name over it. */
function strums(position: number): Placed[] {
  return Array.from({ length: BEATS_PER_BAR }, (_, step) =>
    STRUM_FRETS.map((shape, string) => ({
      string,
      fret: position + shape,
      beat: 2 * BEATS_PER_BAR + step,
      length: 1,
      chordLabel: step % 2 === 0 ? 'Em' : 'Am',
    })),
  ).flat()
}

/** Eight single notes, each with a mark a real solo would carry. */
function marked(position: number): Placed[] {
  const marks: readonly GuitarTechnique[] = [
    { kind: 'bend', bendType: 'bend', semitones: 2 },
    { kind: 'let-ring' },
    { kind: 'slide', slideType: 'shift', toFret: position + 5 },
    { kind: 'vibrato', width: 'wide' },
  ]
  return Array.from({ length: 8 }, (_, step) => ({
    string: step % 4,
    fret: position + 3 + (step % 3),
    beat: 3 * BEATS_PER_BAR + step / 2,
    length: 0.5,
    techniques: [marks[step % marks.length]!],
  }))
}

function notationOf(placed: Placed): GuitarNoteNotation | undefined {
  if (placed.techniques === undefined && placed.chordLabel === undefined)
    return undefined
  return {
    ...(placed.techniques === undefined
      ? {}
      : { techniques: placed.techniques }),
    ...(placed.chordLabel === undefined
      ? {}
      : { chordLabel: placed.chordLabel }),
  }
}

export function madeUpTab(count = MADE_UP_NOTE_COUNT): MadeUpTab {
  const notes: GuitarNote[] = []
  for (let phrase = 0; notes.length < count; phrase += 1) {
    const position = POSITIONS[phrase % POSITIONS.length]!
    const placed = [
      ...run(position),
      ...powerChords(position),
      ...strums(position),
      ...marked(position),
    ]
    for (const note of placed) {
      if (notes.length === count) break
      const midi = OPEN_STRINGS[note.string]! + note.fret
      const notation = notationOf(note)
      notes.push({
        id: `made-up-${notes.length}`,
        midi,
        noteName: midiToNoteNameOctave(midi),
        stringIndex: note.string,
        fret: note.fret,
        startBeat: phrase * PHRASE_BEATS + note.beat,
        duration: note.length,
        targetFreq: midiToFrequency(midi),
        ...(notation === undefined ? {} : { notation }),
      })
    }
  }
  const last = notes.at(-1)
  const end = last === undefined ? 0 : last.startBeat + last.duration
  return { notes, bars: Math.ceil(end / BEATS_PER_BAR) }
}
