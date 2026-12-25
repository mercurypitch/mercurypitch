// ============================================================
// song-names — the names a song's file gives, best first
// ============================================================

import { describe, expect, it } from 'vitest'
import { songNames } from './song-names'

const FILE = 'North Road.mp3'

describe('songNames', () => {
  it('puts what the tags say before the name of the file', () => {
    expect(songNames(FILE, { artist: 'Ada Lane', title: 'North' })).toEqual([
      'Ada Lane - North',
      FILE,
    ])
    expect(songNames(FILE, { title: 'North' })).toEqual(['North', FILE])
    expect(songNames(FILE, {})).toEqual([FILE])
  })

  it.each([
    { artist: 'Unknown Artist', title: 'Track 1' },
    { artist: '<unknown>', title: 'Titel 03' },
    { artist: 'Various Artists', title: '07' },
    { artist: 'Artista desconocido', title: 'Pista 1' },
    { artist: 'Artiste inconnu', title: 'Piste 2' },
    { artist: 'Artista sconosciuto', title: 'Traccia 03' },
  ])('leaves out what a program wrote: $artist, $title', (tags) => {
    expect(songNames(FILE, tags)).toEqual([FILE])
  })

  it('keeps the half that is real, and names that only look made up', () => {
    const half = { artist: 'Ada Lane', title: 'Track 07' }
    expect(songNames(FILE, half)[0]).toBe('Ada Lane - North Road.mp3')
    const odd = { artist: 'Unknown Mortals', title: '22' }
    expect(songNames(FILE, odd)[0]).toBe('Unknown Mortals - 22')
  })

  it('puts a lone artist before a name that has none', () => {
    expect(songNames(FILE, { artist: 'Ada Lane' })).toEqual([
      'Ada Lane - North Road.mp3',
      FILE,
    ])
    const both = 'ada_lane_north_road.mp3'
    expect(songNames(both, { artist: 'Ada Lane' })).toEqual([both])
  })
})
