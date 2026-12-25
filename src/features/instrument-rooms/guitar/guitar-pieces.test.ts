// The room's own piece is a tab like any other: whole bars, every note on the
// string and fret that sound it.
import { describe, expect, it } from 'vitest'
import { roomScore } from '../run/room-score'
import { lastFretOf, neckOf, partsOnStrings } from './guitar-frets'
import { guitarPieces } from './guitar-pieces'

const [piece] = guitarPieces()
const parts = partsOnStrings(piece!.song)

describe('the piece that comes with the Guitar room', () => {
  it('is sixteen bars for a guitar, over a bass and drums', () => {
    expect(parts.map(({ id }) => id)).toEqual(['guitar', 'bass'])
    expect(piece!.scoreTrackId).toBe('guitar')
    expect(piece!.backingTrackIds).toEqual(['bass', 'drums'])
    const score = roomScore(piece!.song, { askedOf: ['guitar'], heard: [] })
    expect(score.bars).toHaveLength(16)
  })

  it.each(parts.map((part) => [part.name, part] as const))(
    '%s: sounds what its strings and frets say',
    (_name, part) => {
      const { openMidi, stringCount } = neckOf(part)!
      for (const note of part.notes) {
        expect(note.stringIndex).toBeLessThan(stringCount)
        expect(note.midi).toBe(openMidi[note.stringIndex!]! + note.fret!)
      }
    },
  )

  it('never asks one string for two notes at once', () => {
    for (const { notes } of parts)
      for (const one of notes)
        for (const other of notes)
          if (one !== other && one.stringIndex === other.stringIndex)
            expect(
              one.startBeat + one.duration <= other.startBeat ||
                other.startBeat + other.duration <= one.startBeat,
            ).toBe(true)
  })

  it('stays within the frets the strip shows', () => {
    expect(lastFretOf(parts[0]!)).toBe(12)
  })
})
