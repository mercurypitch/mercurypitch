// ============================================================
// Party scoreboard rounds — who follows whom, and when
// ============================================================
//
// Each place has a round of portraits that fit one another: a hat next to a
// quiff, curls next to curls. Every step in it was worked out beforehand
// (scripts/morph-faces.py), so nobody can turn into anybody else.

import prepared from '../scripts/scoreboard-faces/board.json'
import type { FaceSpot, PlaceName } from './board-places'

interface Prepared {
  faces: Record<string, FaceSpot | undefined>
  rounds: Record<PlaceName, string[]>
}
const { faces: FACES, rounds: ROUNDS }: Prepared = prepared

const NAMES: readonly PlaceName[] = ['left', 'middle', 'right']

export interface Round {
  /** Portraits by name; after the last one comes the first again. */
  names: readonly string[]
  /** The net of its first step in the file of nets, where the rounds lie one
   * after the other. */
  firstNet: number
}

/** All rounds, in the order of their nets. */
export const ALL_ROUNDS: readonly Round[] = NAMES.map((name, n) => ({
  names: ROUNDS[name],
  firstNet: NAMES.slice(0, n).reduce(
    (before, other) => before + ROUNDS[other].length,
    0,
  ),
}))

/** Everybody else has the middle of the face here (scripts/melt-faces.mjs). */
const USUAL: FaceSpot = { x: 0.5, eyes: 0.5, size: 0.31 }

export const spotOf = (name: string): FaceSpot => FACES[name] ?? USUAL

/** The rounds' portraits have a picture of their own here, without a hand or a
 * microphone. Everybody else has the one from the end card. */
export const pictureOf = (name: string): string =>
  `/party/build/${FACES[name] === undefined ? 'faces' : 'board'}/${name}.webp`

/** What hangs in so many places: a round in each. The winner's own portrait has
 * the first place and stays, and the round it is in rests, or one person could
 * look out of two places. */
export function hangingFor(
  places: number,
  own: string | null,
): (Round | 'own')[] {
  if (own === null) return ALL_ROUNDS.slice(0, places)
  const at = ALL_ROUNDS.findIndex(({ names }) => names.includes(own))
  const others = ALL_ROUNDS.filter((_, n) => n !== Math.max(0, at))
  return ['own' as const, ...others].slice(0, places)
}

/** How long one turns into the next, in seconds. */
export const CHANGE_SEC = 3
/** How long one stands, where others change beside it, and where it is alone. */
const STAND_SEC = 6.3
const ALONE_SEC = 5.25

/** The time from one change to the next, wherever it is, so that the places
 * take turns. */
export const stepSec = (places: number): number =>
  places === 1 ? ALONE_SEC + CHANGE_SEC : (STAND_SEC + CHANGE_SEC) / places

export interface Turns {
  /** Seconds have passed: the place that begins to change now, or null. One
   * that isn't `ready` misses its turn, and the others keep their time. */
  after(seconds: number, ready: (place: number) => boolean): number | null
}

/** Whose turn it is: the last place first, then the one before it. */
export function createTurns(places: number): Turns {
  const step = stepSec(places)
  let left = step
  let next = places - 1
  return {
    after(seconds, ready) {
      left -= seconds
      if (places === 0 || left > 0) return null
      const isReady = ready(next)
      // Alone it has nobody to hold up.
      if (!isReady && places === 1) return null
      const place = next
      next = (next + places - 1) % places
      left = step
      return isReady ? place : null
    },
  }
}
