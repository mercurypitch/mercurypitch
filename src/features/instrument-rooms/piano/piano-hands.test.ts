// Which part each hand plays, off names and where the parts lie.
import { describe, expect, it } from 'vitest'
import type { MidiSong } from '@/lib/midi-song'
import { bandSong, handsSong } from '../run/made-up-song'
import { askedOf, handParts } from './piano-hands'

const renamed = (names: Record<string, string>): MidiSong => {
  const song = handsSong()
  return {
    ...song,
    tracks: song.tracks.map((track) => ({
      ...track,
      name: names[track.id] ?? track.name,
    })),
  }
}

describe('the hands of a song', () => {
  it.each([
    { right: 'Right hand', left: 'Left hand' },
    { right: 'Piano RH', left: 'Piano LH' },
    { right: 'Treble', left: 'Bass clef' },
    // No name says it: the higher part is the right hand.
    { right: 'Piano', left: 'Piano' },
    { right: '', left: '' },
  ])('are found in $right and $left', (names) => {
    const parts = handParts(renamed(names), null)
    expect(parts.hands?.right.id).toBe('right')
    expect(parts.hands?.left.id).toBe('left')
    expect(parts.underneath).toEqual(['kit'])
  })

  it.each([
    ['Piano L.H.', 'Piano R.H.'],
    ['L. H. (melody)', 'R. H.'],
  ])('go by the names %s and %s, whichever lies higher', (higher, lower) => {
    const parts = handParts(renamed({ right: higher, left: lower }), null)
    expect(parts.hands?.left.id).toBe('right')
    expect(parts.hands?.right.id).toBe('left')
  })

  it('are not made up for a band', () => {
    const parts = handParts(bandSong(), 'lead')
    expect(parts.hands).toBeNull()
    expect(parts.single?.id).toBe('lead')
    expect(parts.underneath).toEqual(['rhythm', 'bass', 'flute'])
    expect(askedOf(parts, 'left')).toEqual(['lead'])
  })

  it('ask for the one chosen, or for both', () => {
    const parts = handParts(handsSong(), null)
    expect(askedOf(parts, 'left')).toEqual(['left'])
    expect(askedOf(parts, 'right')).toEqual(['right'])
    expect(askedOf(parts, 'both')).toEqual(['left', 'right'])
  })
})
