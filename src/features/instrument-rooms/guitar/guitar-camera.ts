// ============================================================
// Guitar camera: where the neck stands in the box the room gives it
// ============================================================
//
// Guitar Night frames its highway for a desk and lets a player turn it. Here
// it has to fill whatever a phone gives it, with room for the names over it
// and under it. That room is counted in pixels as well as in shares of the
// box: the names are as tall on a phone 320 px high as on a tablet, and a
// share of a low box is less than they need.

import { fitCamera } from '@/features/guitar-tab-3d/renderer/fit-camera'

/** Under the line: half a note that rests on it, and its string's name. */
const NAMES = 38
/** Over the far end: a chord's name (9 to 25 px over its notes) and air. */
const CHORD = 32
/** Upright, the two lines that say where the song is stand there as well. */
const FACTS = 41

/** The camera for the neck's box, in pixels. */
export function neckCamera(width: number, height: number) {
  const aspect = width / height
  return fitCamera({
    width,
    height,
    over: Math.max(CHORD + (aspect < 1 ? FACTS : 0), height * 0.15),
    under: Math.max(NAMES, height * 0.17),
    // Upright the line takes most of the width. Sideways a neck that wide
    // would be flat, so it leaves more at the sides.
    share: Math.min(0.84, Math.max(0.68, 0.89 - 0.056 * aspect)),
  })
}
