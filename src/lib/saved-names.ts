// ============================================================
// The names the app gives and saves, as a screen shows them
// ============================================================
//
// Some things are in a library before the singer has named any: the scales
// every library starts with (melody-store.ts seeds them) and the group the
// example songs go in. A song can also come with no name at all. The app
// saves an English name with each, and that text is data: a group and a
// melody are found by it, Settings sync carries it, the singer can change
// it. So it is the same in every language, and never changes.
//
// What a screen draws is another matter: the app's own name in the app's
// language, and any other name as it was given. Read a name through these
// where it is drawn, and never where one is saved, compared or handed on.

import { EXAMPLES_GROUP_NAME } from './example-session'
import { SAVED_NAMES } from './saved-names.messages'

/** The scales a library starts with, by the name each is saved under. */
const SCALES: ReadonlyMap<string, () => string> = new Map([
  [
    'C Major Scale (C4)',
    () => SAVED_NAMES.majorScaleAt({ tonic: 'C', note: 'C4' }),
  ],
  [
    'G Major Scale (G4)',
    () => SAVED_NAMES.majorScaleAt({ tonic: 'G', note: 'G4' }),
  ],
  ['C Major Scale', () => SAVED_NAMES.majorScale({ tonic: 'C' })],
  ['G Major Scale', () => SAVED_NAMES.majorScale({ tonic: 'G' })],
  [
    'C Major Scale (C2)',
    () => SAVED_NAMES.majorScaleAt({ tonic: 'C', note: 'C2' }),
  ],
  [
    'G Major Scale (G2)',
    () => SAVED_NAMES.majorScaleAt({ tonic: 'G', note: 'G2' }),
  ],
  ['Chromatic Scale', () => SAVED_NAMES.chromaticScale],
  ['A Minor Scale', () => SAVED_NAMES.minorScale({ tonic: 'A' })],
  ['C Pentatonic', () => SAVED_NAMES.pentatonic({ tonic: 'C' })],
  ['D Dorian', () => SAVED_NAMES.dorian({ tonic: 'D' })],
])

/** One of them in a shorter length: "Chromatic Scale (8 beats)". */
const SHORTER = /^(.+) \((8|12|16) beats\)$/u

/** A melody's name as a screen shows it. */
export function shownMelodyName(saved: string): string {
  const whole = SCALES.get(saved)
  if (whole !== undefined) return whole()
  const [, name = '', beats = ''] = SHORTER.exec(saved) ?? []
  const scale = SCALES.get(name)
  if (scale === undefined) return saved
  return SAVED_NAMES.ofBeats(Number(beats), { scale: scale() })
}

/** A song group's name as a screen shows it. */
export const shownGroupName = (saved: string): string =>
  saved === EXAMPLES_GROUP_NAME ? SAVED_NAMES.examples : saved

/**
 * What a list of songs or a bundle of one writes for a song that has no
 * name, for the device it goes to (song-manifest-service.ts,
 * portable-bundle-service.ts), and a match of lyrics for a title or an
 * artist the site did not give (lyrics-service.ts).
 */
const NO_NAME = 'Unknown'

/** A song's name as a screen shows it, or that it has none. */
export const shownSongName = (saved: string | undefined): string =>
  saved === undefined || saved === NO_NAME ? SAVED_NAMES.unknown : saved

/** The artist of some lyrics as a screen shows it, or that there is none. */
export const shownArtistName = (saved: string): string =>
  saved === NO_NAME ? SAVED_NAMES.unknownArtist : saved

/** What singing found, as a screen shows it: a song's stem, or a melody. */
export const shownMatchName = (found: {
  name: string
  source?: 'melody' | 'stem'
}): string =>
  found.source === 'stem'
    ? shownSongName(found.name)
    : shownMelodyName(found.name)
