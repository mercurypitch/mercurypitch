// ============================================================
// changed-tune — a tune heard twice with one note moved.
//
// The tune is Span's (phrase.ts randomPhrase). The second time, one of
// its notes stands two or three steps away from where it was. That is a
// gap anybody hears between two notes on their own, so what the
// question asks is whether the tune was still in mind.
//
// Pure. Nothing here plays a sound.
// ============================================================

import { PHRASE_DEGREES, randomPhrase } from './phrase'

export interface ChangedTune {
  /** The degrees (1..8) as first played. */
  first: readonly number[]
  /** The same, with one moved. */
  second: readonly number[]
  /** 0-based index of the note that moved. */
  changed: number
}

const MOVES = [-3, -2, 2, 3] as const

export function changedTune(
  length: number,
  random: () => number = Math.random,
  /** A note that stays where it was: its 0-based index. */
  keep: number | null = null,
): ChangedTune {
  const pick = <T>(list: readonly T[]): T =>
    list[Math.min(list.length - 1, Math.floor(random() * list.length))]
  const first = randomPhrase(length, random)
  const changed = pick(first.map((_, i) => i).filter((i) => i !== keep))

  const places = MOVES.map((move) => first[changed] + move).filter((degree) =>
    PHRASE_DEGREES.includes(degree),
  )
  // A note moved onto its neighbor makes a repeated note, which gives the
  // place away: only where there is nowhere else to go.
  const beside = [first[changed - 1], first[changed + 1]]
  const clear = places.filter((degree) => !beside.includes(degree))
  const moved = pick(clear.length > 0 ? clear : places)

  return {
    first,
    second: first.map((degree, i) => (i === changed ? moved : degree)),
    changed,
  }
}
