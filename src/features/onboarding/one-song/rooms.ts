// ============================================================
// One song: the rooms it goes through, and what sounds in each (pure)
// ============================================================
//
// Four stops: Sing, Karaoke Night, one instrument and the party. The
// instrument is one stop because the visitor picks it: three in a row were
// too long for somebody who came for singing.
//
// In each room one part of the song goes quiet, and that is the part the
// visitor takes. `levelsFor` is the whole of it: what is at zero there is
// theirs.

import type { Part } from './song'

/** A room of the song, as the canvas and the sound know it. */
export type RoomId = 'sing' | 'karaoke' | 'piano' | 'guitar' | 'drums' | 'party'

export const INSTRUMENTS = ['piano', 'guitar', 'drums'] as const
export type Instrument = (typeof INSTRUMENTS)[number]

export const isInstrument = (room: RoomId): room is Instrument =>
  (INSTRUMENTS as readonly string[]).includes(room)

/** The way through the rooms, with the instrument the visitor picked. */
export function stopsWith(instrument: Instrument): readonly RoomId[] {
  return ['sing', 'karaoke', instrument, 'party']
}

/** Where the instrument stands on that way. */
export const INSTRUMENT_STOP = 2

/** Where to begin for somebody who left in `room`, by its name: there, or at
 *  Sing for a name that is none. */
export function startFrom(room: string | undefined): {
  instrument: Instrument
  index: number
} {
  const instrument = INSTRUMENTS.find((one) => one === room) ?? 'piano'
  const index = (stopsWith(instrument) as readonly string[]).indexOf(room ?? '')
  return { instrument, index: Math.max(0, index) }
}

export type Levels = Readonly<Partial<Record<Part, number>>>

/** What the visitor does changes two of the rooms. */
export interface Doing {
  /** The example voice sings: the button is held and no microphone is on. */
  exampleSings: boolean
  /** The singer's volume in Karaoke Night, 1 to 0. */
  singer: number
}

const PIANO: Levels = { guitar: 0.55, band: 0.6, bass: 0.85 }
const GUITAR: Levels = { piano: 0.3, band: 0.75, bass: 0.95 }
const DRUMS: Levels = { voice: 0.5, piano: 0.5, guitar: 0.85, bass: 1 }
const PARTY: Levels = {
  voice: 0.6,
  piano: 0.5,
  guitar: 0.7,
  band: 1,
  bass: 1,
  crowd: 1,
}

/** How loud each part is in a room. A part that is not named is silent. */
export function levelsFor(room: RoomId, doing: Doing): Levels {
  switch (room) {
    case 'sing':
      return {
        voice: doing.exampleSings ? 1 : 0,
        piano: 0.8,
        guitar: 0.45,
        bass: 0.6,
        band: 0.18,
      }
    case 'karaoke':
      return {
        voice: doing.singer,
        piano: 0.55,
        guitar: 0.85,
        band: 0.9,
        bass: 0.95,
      }
    case 'piano':
      return PIANO
    case 'guitar':
      return GUITAR
    case 'drums':
      return DRUMS
    case 'party':
      return PARTY
  }
}

/**
 * How often the visitor does a room's one thing before its way on lights up:
 * a phrase sung, the singer out, four notes, three strums, four hits, two
 * cheers. The way on is open from the start; this only says "done here".
 */
export const ENOUGH: Readonly<Record<RoomId, number>> = {
  sing: 1,
  karaoke: 1,
  piano: 4,
  guitar: 3,
  drums: 4,
  party: 2,
}

/** Whoever only listens is not kept waiting either. */
export const ENOUGH_TIME_MS = 20_000
