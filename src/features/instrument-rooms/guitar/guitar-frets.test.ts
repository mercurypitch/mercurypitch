// What the neck is told about a part, and which part a song stands on.
import { describe, expect, it } from 'vitest'
import type { MidiSongPitchedTrack } from '@/lib/midi-song'
import type { RoomSong } from '@/lib/room-songs/room-song'
import { fretsAt, highwayNotes, lastFretOf, neckOf, onStrings, } from './guitar-frets'
import { guitarPieces } from './guitar-pieces'

const [piece] = guitarPieces()
const guitar = piece!.song.tracks[0] as MidiSongPitchedTrack
const keys: MidiSongPitchedTrack = {
  kind: 'pitched',
  id: 'keys',
  name: 'Keys',
  instrumentName: 'Piano',
  noteCount: 1,
  notes: [{ midi: 60, startBeat: 0, duration: 1 }],
}

const stroke = (startBeat: number, duration: number, ...frets: number[]) =>
  frets.map((fret) => ({ startBeat, duration, fret }))

describe('the fret strip', () => {
  const notes = [
    ...stroke(0, 0.5, 2),
    ...stroke(1, 1, 5, 7, 7),
    ...stroke(2, 1, 0),
  ]

  it('lights the stroke that sounds, every fret of it once', () => {
    expect(fretsAt(notes, 0)).toEqual([2])
    expect(fretsAt(notes, 1.5)).toEqual([5, 7])
    expect(fretsAt(notes, 2)).toEqual([0])
  })

  it('shows the next one while nothing sounds, so the hand can move', () => {
    expect(fretsAt(notes, -1)).toEqual([2])
    expect(fretsAt(notes, 0.6)).toEqual([5, 7])
  })

  it('is dark once the song is out of notes', () => {
    expect(fretsAt(notes, 3)).toEqual([])
    expect(fretsAt([], 0)).toEqual([])
  })

  it('grows for a part that goes above the octave', () => {
    const high = {
      ...guitar,
      notes: [
        { midi: 81, startBeat: 0, duration: 1, stringIndex: 0, fret: 17 },
      ],
    }
    expect(lastFretOf(high)).toBe(17)
  })
})

describe('the part on the neck', () => {
  it('keeps the strings, the frets and what is written over them', () => {
    const [first] = highwayNotes(guitar)
    expect(first).toMatchObject({
      id: 'guitar/0',
      midi: 40,
      stringIndex: 5,
      fret: 0,
      notation: { chordLabel: 'Em' },
    })
  })

  it('lets a string ring until it is struck again, whatever is written', () => {
    const on = (stringIndex: number, startBeat: number, duration: number) => ({
      midi: 60,
      startBeat,
      duration,
      stringIndex,
      fret: 1,
    })
    const lasts = highwayNotes({
      ...guitar,
      notes: [on(0, 0, 8), on(1, 0, 8), on(0, 2, 0.5), on(0, 4, 1)],
    }).map(({ duration }) => duration)
    expect(lasts).toEqual([2, 8, 0.5, 1])
  })

  it('has the tuning and the capo of the file', () => {
    expect(
      neckOf({
        ...guitar,
        sourceTuning: [62, 57, 53, 48, 43, 38],
        sourceCapo: 2,
      }),
    ).toEqual({ stringCount: 6, openMidi: [62, 57, 53, 48, 43, 38], capo: 2 })
    expect(neckOf(keys)).toBeUndefined()
  })

  it('is one on strings, also where a song was kept standing on another', () => {
    const song = { ...piece!.song, tracks: [keys, ...piece!.song.tracks] }
    const kept: RoomSong = {
      ...piece!,
      song,
      scoreTrackId: 'keys',
      backingTrackIds: ['guitar'],
    }
    expect(onStrings(kept)).toMatchObject({
      scoreTrackId: 'guitar',
      backingTrackIds: ['keys'],
    })
    expect(onStrings(piece!)).toBe(piece)
  })
})
