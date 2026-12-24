// ============================================================
// Whose voice: the singer's, the song's from the speakers, or too little
// ============================================================

import { describe, expect, it } from 'vitest'
import type { ComparisonPoint } from './mic-scoring'
import { ENOUGH_TO_SAY, whoSang } from './whose-voice'

/** `count` verdicts, off by these cents in turn. */
const sung = (count: number, cents: readonly number[]): ComparisonPoint[] =>
  Array.from({ length: count }, (_, i) => {
    const centsOff = cents[i % cents.length]
    return {
      time: i / 30,
      vocalNote: 'A4',
      micNote: 'A4',
      centsOff,
      inTolerance: Math.abs(centsOff) <= 50,
    }
  })

/** The share of the song's rests a microphone hears a note in. */
const HEADPHONES = 0
const SPEAKERS = 0.5
/** Where the artist's volume stands: untouched, or off. */
const LOUD = 0.8
const OFF = 0

/** Clean from the speakers: most of it dead on, hardly any of it missed. */
const SONG = [3, -4, 1, 14, -6, 2, 8, -18, 5, 220]
/** With the band in its way: half of what is on the note is dead on, and a
    fifth is not on the note at all. */
const SONG_AND_BAND = [3, -4, 12, -22, 1, 31, -8, 17, 240, -180]
/** Somebody who sings very well: a third dead on, a tenth missed. */
const VERY_GOOD = [5, -14, 28, 9, -33, 19, -7, 24, -41, 130]
/** Nobody misses less, and half of it is dead on. */
const NEVER_OFF = [3, -14, 8, 21, -9, -28, 2, 17, -6, 33]
/** More off the note than on it. */
const MOSTLY_OFF = [180, -140, 26, -90, 4, 150, -210, 17, -38, -160]
/** The band with the artist turned off: now and then it plays the song's note. */
const BAND_ALONE = [180, -140, 26, -90, 4, 150, -210, 75, 330, -160]

describe('whoSang', () => {
  it('cannot say from very little singing', () => {
    expect(whoSang(sung(ENOUGH_TO_SAY - 1, VERY_GOOD), HEADPHONES, LOUD)).toBe(
      'little',
    )
    expect(whoSang([], SPEAKERS, LOUD)).toBe('little')
    expect(whoSang(sung(ENOUGH_TO_SAY, VERY_GOOD), HEADPHONES, LOUD)).toBe(
      'singer',
    )
  })

  it('knows the song by how exact it is', () => {
    expect(whoSang(sung(100, SONG), SPEAKERS, LOUD)).toBe('song')
    // Played softly, the band is lost and only the voice comes in.
    expect(whoSang(sung(100, SONG), HEADPHONES, LOUD)).toBe('song')
  })

  it('knows it with the band in its way, by how exact it is for all it misses', () => {
    expect(whoSang(sung(100, SONG_AND_BAND), SPEAKERS, LOUD)).toBe('song')
  })

  it('knows the band alone, with the artist turned off, by how little is right', () => {
    expect(whoSang(sung(100, BAND_ALONE), SPEAKERS, OFF)).toBe('song')
  })

  // Beside the artist nobody singing comes to three quarters and more: as
  // little as this is somebody, far off.
  it('takes nobody for the band who sings that far off beside the artist', () => {
    expect(whoSang(sung(100, BAND_ALONE), SPEAKERS, LOUD)).toBe('singer')
  })

  it('asks that up to half of their volume and no further', () => {
    const at = (level: number) =>
      whoSang(sung(100, BAND_ALONE), SPEAKERS, level)
    expect(at(0.5)).toBe('song')
    expect(at(0.51)).toBe('singer')
  })

  it('takes nobody for the song on either who sings in headphones', () => {
    expect(whoSang(sung(100, SONG_AND_BAND), HEADPHONES, LOUD)).toBe('singer')
    expect(whoSang(sung(100, BAND_ALONE), HEADPHONES, OFF)).toBe('singer')
  })

  it.each([
    ['very well', VERY_GOOD],
    ['with next to nothing missed', NEVER_OFF],
    ['mostly off', MOSTLY_OFF],
  ])(
    'leaves a singer their score who sings %s over the speakers',
    (_, cents) => {
      expect(whoSang(sung(300, cents), SPEAKERS, LOUD)).toBe('singer')
      expect(whoSang(sung(300, cents), SPEAKERS, OFF)).toBe('singer')
    },
  )
})
