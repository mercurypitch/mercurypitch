// ============================================================
// Song rows: a song's name on two lines, and what finds it
// ============================================================

import { describe, expect, it } from 'vitest'
import { isFoundBy, titleAndArtist } from './song-rows'

describe('a song’s name on two lines', () => {
  it.each([
    ['Paper Lanterns - Night Tram', 'Night Tram', 'Paper Lanterns'],
    ['Paper Lanterns · Night Tram', 'Night Tram', 'Paper Lanterns'],
    ['Paper Lanterns – Night Tram', 'Night Tram', 'Paper Lanterns'],
    // Only the first one parts them.
    ['Oslo Weather - Salt - live', 'Salt - live', 'Oslo Weather'],
  ])('%s', (name, title, artist) => {
    expect(titleAndArtist(name)).toEqual({ title, artist })
  })

  it.each([
    'Night Tram',
    'Half-Lit Harbour',
    '03 - Night Tram',
    'Night Tram - ',
    ' - Night Tram',
  ])('stays whole: "%s"', (name) => {
    expect(titleAndArtist(name)).toEqual({ title: name })
  })
})

describe('finding a song', () => {
  it('takes the words in any order, and part of one', () => {
    expect(isFoundBy('Paper Lanterns - Night Tram', 'tram pap')).toBe(true)
    expect(isFoundBy('Paper Lanterns - Night Tram', 'tram salt')).toBe(false)
  })

  it('takes a word without its accents', () => {
    expect(isFoundBy('Élodie - Žuti tramvaj', 'elodie zuti')).toBe(true)
    expect(isFoundBy('Đurđica', 'durd')).toBe(true)
  })

  it('takes everything with nothing typed', () => {
    expect(isFoundBy('Night Tram', '  ')).toBe(true)
  })
})
