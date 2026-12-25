// ============================================================
// The piece that comes with the Guitar room
// ============================================================
//
// Ours, written for this room: sixteen bars in E minor, picked over open
// chords, with a phrase up the neck in the middle so the hand has somewhere
// to go. A bass and a few drums sound under it, which also shows what a file
// of a player's own brings along.

import type { GuitarNoteNotation } from '@/lib/guitar/guitar-notation'
import type { MidiSong, MidiSongNote, MidiSongPercussionHit, MidiSongPitchedTrack, } from '@/lib/midi-song'
import type { RoomSong } from '@/lib/room-songs/room-song'
import { choiceWithin } from '@/lib/room-songs/room-song'

const BEATS_PER_BAR = 4
/** The day it was written; a song of the room's has no day it was added. */
const WRITTEN = '2026-12-25T00:00:00.000Z'

/** Open strings, the highest first, as the highway counts them. */
export const GUITAR_STRINGS: readonly number[] = [64, 59, 55, 50, 45, 40]
export const BASS_STRINGS: readonly number[] = [43, 38, 33, 28]

/** A string and a fret. */
type Stop = readonly [string: number, fret: number]
/** Eight quavers of a bar, one stop to each. */
type Picked = readonly Stop[]

const EM: Picked = [
  [5, 0],
  [3, 2],
  [2, 0],
  [1, 0],
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 2],
]
const C: Picked = [
  [4, 3],
  [3, 2],
  [2, 0],
  [1, 1],
  [0, 0],
  [1, 1],
  [2, 0],
  [3, 2],
]
const G: Picked = [
  [5, 3],
  [3, 0],
  [2, 0],
  [1, 0],
  [0, 3],
  [1, 0],
  [2, 0],
  [3, 0],
]
const D: Picked = [
  [3, 0],
  [2, 2],
  [1, 3],
  [0, 2],
  [1, 3],
  [2, 2],
  [1, 3],
  [0, 2],
]
/** The same chords with a tune on the top string. */
const EM_SUNG: Picked = [
  [5, 0],
  [2, 0],
  [1, 0],
  [0, 3],
  [2, 0],
  [0, 2],
  [1, 0],
  [0, 0],
]
const C_SUNG: Picked = [
  [4, 3],
  [2, 0],
  [1, 1],
  [0, 0],
  [2, 0],
  [0, 3],
  [1, 1],
  [0, 0],
]
const G_SUNG: Picked = [
  [5, 3],
  [2, 0],
  [1, 0],
  [0, 3],
  [2, 0],
  [1, 3],
  [1, 0],
  [2, 0],
]

/** Up the neck, one note at a time: a stop and the beats it is held. */
const CLIMB: readonly (readonly [Stop, number])[] = [
  // A minor, at the fifth fret
  [[2, 5], 1],
  [[1, 5], 1],
  [[0, 5], 1.5],
  [[1, 8], 0.5],
  // C
  [[1, 8], 1],
  [[1, 5], 1],
  [[2, 5], 2],
  // G, at the seventh
  [[2, 7], 1],
  [[1, 8], 1],
  [[0, 7], 1.5],
  [[1, 8], 0.5],
  // D
  [[2, 7], 1],
  [[1, 7], 1],
  [[2, 7], 2],
]

const stopNote = (
  [stringIndex, fret]: Stop,
  startBeat: number,
  duration: number,
  velocity: number,
  notation?: GuitarNoteNotation,
): MidiSongNote => ({
  midi: GUITAR_STRINGS[stringIndex]! + fret,
  startBeat,
  duration,
  velocity,
  stringIndex,
  fret,
  ...(notation === undefined ? {} : { notation }),
})

function guitar(): MidiSongNote[] {
  const notes: MidiSongNote[] = []
  const pick = (bar: number, stops: Picked, chordLabel: string): void =>
    stops.forEach((stop, at) => {
      notes.push(
        stopNote(
          stop,
          bar * BEATS_PER_BAR + at / 2,
          0.5,
          at === 0 ? 96 : 76,
          at === 0 ? { chordLabel } : undefined,
        ),
      )
    })
  pick(0, EM, 'Em')
  pick(1, C, 'C')
  pick(2, G, 'G')
  pick(3, D, 'D')
  pick(4, EM_SUNG, 'Em')
  pick(5, C_SUNG, 'C')
  pick(6, G_SUNG, 'G')
  pick(7, D, 'D')
  let beat = 8 * BEATS_PER_BAR
  for (const [stop, length] of CLIMB) {
    notes.push(stopNote(stop, beat, length, 92))
    beat += length
  }
  pick(12, EM_SUNG, 'Em')
  pick(13, C_SUNG, 'C')
  pick(14, D, 'D')
  // The last chord, all of it, and let it ring.
  const close: readonly Stop[] = [
    [5, 0],
    [4, 2],
    [3, 2],
    [2, 0],
    [1, 0],
    [0, 0],
  ]
  for (const stop of close)
    notes.push(
      stopNote(stop, 15 * BEATS_PER_BAR, BEATS_PER_BAR, 88, {
        chordLabel: 'Em',
      }),
    )
  return notes
}

/** The root of each bar, on the bass: a string and a fret. */
const ROOTS: readonly Stop[] = [
  [3, 0],
  [2, 3],
  [3, 3],
  [1, 0],
  [3, 0],
  [2, 3],
  [3, 3],
  [1, 0],
  [2, 0],
  [2, 3],
  [3, 3],
  [1, 0],
  [3, 0],
  [2, 3],
  [1, 0],
  [3, 0],
]

const bass = (): MidiSongNote[] =>
  ROOTS.flatMap(([stringIndex, fret], bar) => {
    const midi = BASS_STRINGS[stringIndex]! + fret
    const start = bar * BEATS_PER_BAR
    const last = bar === ROOTS.length - 1
    return (
      last
        ? [[0, 4]]
        : [
            [0, 1.5],
            [1.5, 0.5],
            [2, 1.9],
          ]
    ).map(([at, duration]) => ({
      midi,
      startBeat: start + at!,
      duration: duration!,
      velocity: 84,
      stringIndex,
      fret,
    }))
  })

const KICK = 36
const RIM = 37
const HAT = 42

/** In from the fifth bar, out for the last. */
function drums(): MidiSongPercussionHit[] {
  const hit = (
    gmKey: number,
    startBeat: number,
    velocity: number,
  ): MidiSongPercussionHit => ({ gmKey, startBeat, velocity })
  return Array.from({ length: 11 }, (_, index) => {
    const start = (index + 4) * BEATS_PER_BAR
    return [
      hit(KICK, start, 84),
      hit(KICK, start + 2, 74),
      hit(RIM, start + 1, 54),
      hit(RIM, start + 3, 54),
      ...Array.from({ length: 8 }, (__, at) =>
        hit(HAT, start + at / 2, at % 2 === 0 ? 42 : 28),
      ),
    ]
  }).flat()
}

function pitched(
  id: string,
  name: string,
  notes: MidiSongNote[],
  rest: Partial<MidiSongPitchedTrack>,
): MidiSongPitchedTrack {
  return {
    kind: 'pitched',
    id,
    name,
    instrumentName: name,
    noteCount: notes.length,
    notes,
    sourceCapo: 0,
    ...rest,
  }
}

function harbourRoad(): MidiSong {
  const hits = drums()
  return {
    bpm: 84,
    tracks: [
      pitched('guitar', 'Guitar', guitar(), {
        instrumentFamily: 'acoustic-guitar',
        sourceProgram: 25,
        sourceTuning: GUITAR_STRINGS,
      }),
      pitched('bass', 'Bass', bass(), {
        instrumentFamily: 'bass',
        sourceProgram: 33,
        sourceTuning: BASS_STRINGS,
      }),
      {
        kind: 'percussion',
        id: 'drums',
        name: 'Drums',
        instrumentName: 'Drums',
        noteCount: hits.length,
        notes: [],
        percussionHits: hits,
        droppedHitCount: 0,
      },
    ],
  }
}

/** The room's own songs, as they stand before anybody has played them. */
export function guitarPieces(): RoomSong[] {
  const song = harbourRoad()
  return [
    {
      id: 'room/guitar/harbour-road',
      room: 'guitar',
      name: 'Harbour Road',
      sourceKey: 'room:harbour-road',
      addedAt: WRITTEN,
      openedAt: WRITTEN,
      song,
      ...choiceWithin(song, 'guitar', undefined),
      leftAt: null,
      hands: 'both',
    },
  ]
}
