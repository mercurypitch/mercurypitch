// ============================================================
// The piece that comes with the Piano room
// ============================================================
//
// Ours, written for this room: sixteen bars for two hands, slow enough to
// play on the glass. The right hand stays inside one octave for a phrase and
// rests before it moves to another, so the keys on the screen can follow it.
// It grew out of Piano Night's study (piano-night-demo-project.ts), whose
// harmony it keeps.

import type { MidiSong, MidiSongNote, MidiSongPitchedTrack, } from '@/lib/midi-song'
import type { RoomSong } from '@/lib/room-songs/room-song'
import { choiceWithin } from '@/lib/room-songs/room-song'

const BEATS_PER_BAR = 4
/** The day it was written; a song of the room's has no day it was added. */
const WRITTEN = '2026-12-25T00:00:00.000Z'

/** Bass and three chord notes, a bar each. */
const HARMONY = [
  { bass: 44, chord: [51, 55, 60] },
  { bass: 41, chord: [48, 53, 56] },
  { bass: 48, chord: [51, 55, 58] },
  { bass: 46, chord: [50, 53, 58] },
] as const

/** The melody a bar at a time: a key and the beats it is held. 0 rests. */
type Bar = readonly (readonly [number, number])[]
const SONG: readonly Bar[] = [
  [
    [67, 1],
    [68, 1],
    [70, 1],
    [67, 1],
  ],
  [
    [65, 1],
    [67, 1],
    [68, 2],
  ],
  [
    [67, 1],
    [72, 1],
    [70, 1],
    [67, 1],
  ],
  [
    [65, 2],
    [0, 2],
  ],
]
const ANSWER: readonly Bar[] = [
  [
    [67, 1],
    [68, 1],
    [70, 1],
    [72, 1],
  ],
  [
    [68, 1],
    [67, 1],
    [65, 2],
  ],
  [
    [63, 1],
    [65, 1],
    [67, 1],
    [70, 1],
  ],
  [
    [62, 1],
    [0, 3],
  ],
]
const ABOVE: readonly Bar[] = [
  [
    [79, 1],
    [80, 1],
    [82, 1],
    [79, 1],
  ],
  [
    [77, 1],
    [79, 1],
    [80, 2],
  ],
  [
    [79, 1],
    [84, 1],
    [82, 1],
    [79, 1],
  ],
  [
    [77, 1],
    [0, 3],
  ],
]
const CLOSE: readonly Bar[] = [
  [
    [67, 1],
    [68, 1],
    [70, 1],
    [67, 1],
  ],
  [
    [65, 1],
    [68, 1],
    [67, 2],
  ],
  [
    [63, 1],
    [67, 1],
    [65, 1],
    [62, 1],
  ],
  [[63, 4]],
]

const note = (
  midi: number,
  startBeat: number,
  duration: number,
  velocity: number,
): MidiSongNote => ({ midi, startBeat, duration, velocity })

function rightHand(): MidiSongNote[] {
  const notes: MidiSongNote[] = []
  let beat = 0
  for (const bar of [...SONG, ...ANSWER, ...ABOVE, ...CLOSE]) {
    for (const [midi, length] of bar) {
      if (midi > 0) notes.push(note(midi, beat, length * 0.92, 88))
      beat += length
    }
  }
  return notes
}

function leftHand(): MidiSongNote[] {
  return Array.from({ length: 16 }, (_, bar) => {
    const { bass, chord } = HARMONY[bar % HARMONY.length]!
    const start = bar * BEATS_PER_BAR
    return [
      note(bass, start, 1.9, 74),
      ...chord.map((midi, index) => note(midi, start + 2 + index * 0.5, 1, 56)),
    ]
  }).flat()
}

const track = (
  id: string,
  name: string,
  notes: MidiSongNote[],
): MidiSongPitchedTrack => ({
  kind: 'pitched',
  id,
  name,
  instrumentName: 'Piano',
  noteCount: notes.length,
  notes,
  instrumentFamily: 'neutral',
  sourceProgram: 0,
})

const lastLight = (): MidiSong => ({
  bpm: 72,
  tracks: [
    track('right', 'Right hand', rightHand()),
    track('left', 'Left hand', leftHand()),
  ],
})

/** The room's own songs, as they stand before anybody has played them. */
export function pianoPieces(): RoomSong[] {
  const song = lastLight()
  return [
    {
      id: 'room/piano/last-light',
      room: 'piano',
      name: 'Last Light',
      sourceKey: 'room:last-light',
      addedAt: WRITTEN,
      openedAt: WRITTEN,
      song,
      ...choiceWithin(song, 'right', undefined),
      leftAt: null,
      // One hand can be played on the glass.
      hands: 'right',
    },
  ]
}
