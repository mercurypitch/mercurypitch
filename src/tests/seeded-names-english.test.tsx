// ============================================================
// The scales every library starts with, by their English names
// ============================================================
//
// The names the first launch saves, all forty, and what the lists and the
// bars of a phone draw of them: the same words. A name is data (it is saved,
// and Settings sync carries it), so the saved text stays as it is whatever
// the app draws.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { resetNotifications } from '@/stores/notifications-store'
import { namesListed, openSong, seeds } from './seeded-names.fixture'

/** The ten scales, each whole and in three lengths. */
const SCALES = [
  'C Major Scale (C4)',
  'G Major Scale (G4)',
  'C Major Scale',
  'G Major Scale',
  'C Major Scale (C2)',
  'G Major Scale (G2)',
  'Chromatic Scale',
  'A Minor Scale',
  'C Pentatonic',
  'D Dorian',
]
const NAMES = SCALES.flatMap((scale) => [
  scale,
  `${scale} (8 beats)`,
  `${scale} (12 beats)`,
  `${scale} (16 beats)`,
])

beforeEach(() => {
  localStorage.clear()
  resetNotifications()
})
afterEach(() => {
  localStorage.clear()
})

describe('the scales a library starts with', () => {
  it('are saved under these forty names, by the System', () => {
    const saved = seeds()
    expect(saved.map((melody) => melody.name)).toEqual(NAMES)
    expect(new Set(saved.map((melody) => melody.author))).toEqual(
      new Set(['System']),
    )
  })

  it('are drawn under them in the list a song is picked from', () => {
    expect(namesListed(seeds())).toEqual(NAMES)
  })

  it('keep a name the singer gave', () => {
    const [scale] = seeds()
    const mine = { ...scale!, name: 'My warm-up (8 beats)' }
    expect(namesListed([mine])).toEqual(['My warm-up (8 beats)'])
  })

  it('are named by the bar, and hand the instrument the saved name', () => {
    seeds()
    const song = openSong('scale-major-c4')
    expect(song.named()).toBe('C Major Scale (C4)')
    expect(song.handed()).toBe('C Major Scale (C4)')
    song.dispose()
  })
})
