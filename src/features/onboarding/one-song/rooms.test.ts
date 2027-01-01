import { describe, expect, it } from 'vitest'
import type { Levels, RoomId } from './rooms'
import { INSTRUMENT_STOP, INSTRUMENTS, levelsFor, stopsWith } from './rooms'
import type { SongPart } from './song-parts'

const QUIET = {
  exampleSings: false,
  singer: 1,
  muted: new Set<SongPart>(),
}

/** The part each room leaves to the visitor. */
const THEIRS: ReadonlyArray<readonly [RoomId, keyof Levels]> = [
  ['sing', 'voice'],
  ['piano', 'piano'],
  ['guitar', 'guitar'],
  ['drums', 'band'],
]

describe('the rooms', () => {
  it('have one stop for whichever instrument is picked', () => {
    for (const instrument of INSTRUMENTS) {
      const stops = stopsWith(instrument)
      expect(stops[INSTRUMENT_STOP]).toBe(instrument)
      expect(stops).toEqual(['sing', 'karaoke', instrument, 'party', 'yours'])
    }
  })

  it.each(THEIRS)('leave %s without its %s, for the visitor', (room, part) => {
    expect(levelsFor(room, QUIET)[part] ?? 0).toBe(0)
    const others = Object.entries(levelsFor(room, QUIET)).filter(
      ([name]) => name !== part,
    )
    expect(others.some(([, level]) => level > 0.5)).toBe(true)
  })

  it('give the example voice only while it is asked for', () => {
    expect(levelsFor('sing', { ...QUIET, exampleSings: true }).voice).toBe(1)
  })

  it('turn the singer of Karaoke Night down with the fader, and nobody else', () => {
    const full = levelsFor('karaoke', QUIET)
    const out = levelsFor('karaoke', { ...QUIET, singer: 0 })
    expect(out).toEqual({ ...full, voice: 0 })
    expect(levelsFor('party', { ...QUIET, singer: 0 }).voice).toBeGreaterThan(0)
  })

  it('have a crowd at the party, and in the last stop as the rest of the song', () => {
    const rooms: RoomId[] = ['sing', 'karaoke', 'piano', 'guitar', 'drums']
    for (const room of rooms)
      expect(levelsFor(room, QUIET).crowd).toBeUndefined()
    expect(levelsFor('party', QUIET).crowd).toBe(1)
    expect(levelsFor('yours', QUIET).crowd).toBeGreaterThan(0)
  })
})
