// ============================================================
// Party fine pitches — what the voice judge hears besides the notes
// ============================================================
//
// A song's drawn notes are simplified, and cover the short pitches the artist
// passed through on them. A singer who follows the artist lands on those, so
// they travel with the song. This file is part of the TV's stage script: it
// takes nothing from the app but types.

import type { TvStageSong } from '@/lib/tv-stage/protocol'

/** A pitch the artist held, too short to draw: start, end (seconds), midi. */
export type FinePitch = readonly [number, number, number]

/** The app's stage song, with its fine pitches where it has any. */
export type PartyStageSong = TvStageSong & {
  readonly fine?: readonly FinePitch[]
}

/** The fine pitches of a song that came over the network, or none. */
export function finePitchesOf(message: unknown): readonly FinePitch[] {
  const fine = (message as { fine?: unknown } | null)?.fine
  if (!Array.isArray(fine)) return []
  return fine.filter(
    (each): each is FinePitch =>
      Array.isArray(each) &&
      each.length === 3 &&
      each.every((value) => typeof value === 'number' && isFinite(value)),
  )
}
