// ============================================================
// Guitar frets: a song's part as the highway and the fret strip read it
// ============================================================

import type { GuitarHitResult } from '@/features/guitar/runtime/guitar-performance-contract'
import { midiToFrequency } from '@/lib/frequency-to-note'
import type { GuitarNote } from '@/lib/guitar/guitar-synth'
import type { MidiSong, MidiSongPitchedTrack } from '@/lib/midi-song'
import { isPitchedMidiSongTrack } from '@/lib/midi-song'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import type { RoomSong } from '@/lib/room-songs/room-song'
import { choiceWithin } from '@/lib/room-songs/room-song'
import { namesStrings } from '../reading/song-file'
import type { ScoreNote } from '../run/room-score'
import { firstFrom } from '../run/room-score'

/** Two notes this close are one stroke. */
const TOGETHER_BEATS = 0.02

/** The parts the highway can draw, in the file's order. */
export const partsOnStrings = (song: MidiSong): MidiSongPitchedTrack[] =>
  song.tracks.filter(
    (track): track is MidiSongPitchedTrack =>
      isPitchedMidiSongTrack(track) && namesStrings(track),
  )

/**
 * The song with a part on strings chosen. A file read without a choice, and
 * a song from the web page's old list, may stand on a part that names none.
 */
export function onStrings(one: RoomSong): RoomSong {
  const parts = partsOnStrings(one.song)
  if (parts.some(({ id }) => id === one.scoreTrackId)) return one
  const [fullest] = [...parts].sort((a, b) => b.notes.length - a.notes.length)
  if (fullest === undefined) return one
  const before = one.scoreTrackId
  return {
    ...one,
    ...choiceWithin(
      one.song,
      fullest.id,
      before === null ? one.backingTrackIds : [...one.backingTrackIds, before],
    ),
  }
}

/**
 * How long each note rings: a string sounds until it ends or is struck again,
 * whatever the file writes. In the order of the notes.
 */
function ringing(notes: MidiSongPitchedTrack['notes']): number[] {
  const lasts = notes.map(({ duration }) => duration)
  const before = new Map<number, number>()
  const inTime = notes
    .map((_, index) => index)
    .sort((a, b) => notes[a]!.startBeat - notes[b]!.startBeat)
  for (const index of inTime) {
    const { stringIndex = 0, startBeat } = notes[index]!
    const last = before.get(stringIndex)
    if (last !== undefined) {
      const until = startBeat - notes[last]!.startBeat
      if (until >= TOGETHER_BEATS) lasts[last] = Math.min(lasts[last]!, until)
    }
    before.set(stringIndex, index)
  }
  return lasts
}

/** The part as the highway draws it; the ids are the score's own. */
export function highwayNotes(track: MidiSongPitchedTrack): GuitarNote[] {
  const lasts = ringing(track.notes)
  return track.notes.map((note, index) => ({
    id: `${track.id}/${index}`,
    midi: note.midi,
    noteName: midiToNoteNameOctave(note.midi),
    stringIndex: note.stringIndex ?? 0,
    fret: note.fret ?? 0,
    startBeat: note.startBeat,
    duration: lasts[index]!,
    targetFreq: midiToFrequency(note.midi),
    ...(note.velocity === undefined ? {} : { velocity: note.velocity }),
    ...(note.notation === undefined ? {} : { notation: note.notation }),
  }))
}

/** A note that was heard, as the highway flashes it; `at` is now. */
export const landedOn = (
  note: ScoreNote,
  at: number = Date.now(),
): GuitarHitResult => ({
  itemIndex: note.id,
  midiNote: note.midi,
  noteName: midiToNoteNameOctave(note.midi),
  stringIndex: note.stringIndex ?? 0,
  timing: 'good',
  score: 0,
  timestamp: at,
})

export interface Neck {
  readonly stringCount: number
  readonly openMidi: readonly number[]
  readonly capo?: number
}

/** The instrument the file says the part is for; undefined where it does not. */
export function neckOf(track: MidiSongPitchedTrack): Neck | undefined {
  const { sourceTuning, sourceCapo } = track
  if (sourceTuning === undefined || sourceTuning.length === 0) return undefined
  return {
    stringCount: sourceTuning.length,
    openMidi: sourceTuning,
    ...(sourceCapo === undefined ? {} : { capo: sourceCapo }),
  }
}

/** What the strip shows at least: the frets up to the octave. */
const STRIP_FRETS = 12

/** The last fret the strip needs for this part. */
export const lastFretOf = (track: MidiSongPitchedTrack): number =>
  track.notes.reduce(
    (most, note) => Math.max(most, note.fret ?? 0),
    STRIP_FRETS,
  )

interface Fretted {
  readonly startBeat: number
  readonly duration: number
  readonly fret?: number
}

/** Where the hand is: the frets of the stroke that sounds, or of the next. */
export function fretsAt(notes: readonly Fretted[], beat: number): number[] {
  // The first that starts after now; one that starts now is being played.
  const after = firstFrom(notes, beat + 1e-6)
  const last = notes[after - 1]
  const holds = last !== undefined && last.startBeat + last.duration > beat
  const stroke = holds ? last : notes[after]
  if (stroke === undefined) return []
  const frets = new Set<number>()
  let at = holds ? after - 1 : after
  while (at > 0 && stroke.startBeat - notes[at - 1]!.startBeat < TOGETHER_BEATS)
    at -= 1
  for (; at < notes.length; at += 1) {
    const note = notes[at]!
    if (note.startBeat - stroke.startBeat >= TOGETHER_BEATS) break
    if (note.fret !== undefined) frets.add(note.fret)
  }
  return [...frets].sort((a, b) => a - b)
}
