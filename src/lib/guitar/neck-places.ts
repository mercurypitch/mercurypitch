// How often something stands on the neck, counted as the neck draws it.

import { MAX_FRET, OPEN_MIDI } from './constants'

/**
 * On how many places, a string and a fret, the neck has a note that `matches`
 * takes. One pitch can stand on four of them: the C above the open low
 * strings is on the B string's first fret, the G string's fifth, the D
 * string's tenth and the A string's fifteenth.
 */
export function neckPlaces(matches: (midi: number) => boolean): number {
  let places = 0
  for (const open of OPEN_MIDI) {
    for (let fret = 0; fret <= MAX_FRET; fret++) {
      if (matches(open + fret)) places++
    }
  }
  return places
}
