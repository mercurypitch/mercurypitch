// ============================================================
// A made-up song, for the rooms' own tests
// ============================================================

import type { MidiSong, MidiSongNote } from '@/lib/midi-song'

/** Four crotchets a bar for `bars` bars, up a scale. */
const line = (bars: number, from: number): MidiSongNote[] =>
  Array.from({ length: bars * 4 }, (_, index) => ({
    midi: from + [0, 2, 4, 5][index % 4]!,
    startBeat: index,
    duration: 1,
    velocity: 100,
  }))

/** Two hands and a kit, eight bars of 4/4 at 120. */
export function handsSong(more: Partial<MidiSong> = {}): MidiSong {
  const right = line(8, 72)
  const left = line(8, 48).filter((_, index) => index % 2 === 0)
  return {
    bpm: 120,
    tracks: [
      {
        kind: 'pitched',
        id: 'right',
        name: 'Right hand',
        instrumentName: 'Acoustic Grand Piano',
        noteCount: right.length,
        notes: right,
        instrumentFamily: 'neutral',
      },
      {
        kind: 'pitched',
        id: 'left',
        name: 'Left hand',
        instrumentName: 'Acoustic Grand Piano',
        noteCount: left.length,
        notes: left,
        instrumentFamily: 'neutral',
      },
      {
        kind: 'percussion',
        id: 'kit',
        name: 'Drums',
        instrumentName: 'Drum Kit',
        noteCount: 0,
        notes: [],
        droppedHitCount: 0,
        percussionHits: [{ gmKey: 36, startBeat: 0, velocity: 100 }],
      },
    ],
    ...more,
  }
}

/** Two guitars and a bass on their strings, and a flute that has none. */
export function bandSong(): MidiSong {
  const strung = (notes: MidiSongNote[]): MidiSongNote[] =>
    notes.map((note) => ({ ...note, stringIndex: 3, fret: note.midi - 50 }))
  const part = (
    id: string,
    name: string,
    notes: MidiSongNote[],
    instrumentFamily: 'electric-guitar' | 'bass' | 'neutral',
  ): MidiSong['tracks'][number] => ({
    kind: 'pitched',
    id,
    name,
    instrumentName: name,
    noteCount: notes.length,
    notes,
    instrumentFamily,
  })
  return {
    bpm: 120,
    tracks: [
      part('rhythm', 'Rhythm Guitar', strung(line(8, 50)), 'electric-guitar'),
      part('lead', 'Lead Guitar', strung(line(4, 57)), 'electric-guitar'),
      part('bass', 'Bass', strung(line(8, 50)), 'bass'),
      part('flute', 'Flute', line(2, 72), 'neutral'),
    ],
  }
}
