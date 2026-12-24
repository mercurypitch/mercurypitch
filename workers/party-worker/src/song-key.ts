// ============================================================
// Party song key — one of our songs, moved to suit its singer
// ============================================================
//
// LG's TVs let no page work on the sound of a song that plays. So the singer's
// phone works out the whole song in the new key and sends that, a song from a
// phone like any other. Its id says which song it is and how many semitones it
// has moved: `josephine.key-2`.

import { exampleSong } from './example-songs'
import type { Media } from './protocol'

/** Semitones up or down, as in the app (src/lib/key-shift/key-shift.ts). */
export const MAX_KEY = 6

const MOVED = /^(.+)\.key(-?[1-6])$/

export function isKey(value: unknown): value is number {
  return Number.isInteger(value) && Math.abs(value as number) <= MAX_KEY
}

/** As the app writes it (formatKeyShift), with a real minus sign. */
export function keyText(key: number): string {
  if (key === 0) return '0'
  return key > 0 ? `+${key}` : `\u2212${-key}`
}

/** How far a song has moved from its own key. */
export function keyOf(media: Media): number {
  const moved = media.kind === 'phone' ? MOVED.exec(media.id) : null
  return moved === null ? 0 : Number(moved[2])
}

/** The song as it was before anyone moved it. */
export function inOwnKey(media: Media): Media {
  const moved = media.kind === 'phone' ? MOVED.exec(media.id) : null
  if (moved === null) return media
  const id = moved[1] ?? ''
  return { kind: exampleSong(id) === null ? 'phone' : 'example', id }
}

/** The same song, so many semitones from its own key. */
export function inKey(media: Media, key: number): Media {
  const own = inOwnKey(media)
  if (own.kind === 'youtube' || key === 0) return own
  return { kind: 'phone', id: `${own.id}.key${key}` }
}

/** Whether two are one song, whatever keys they are in. */
export function isSameSong(a: Media, b: Media): boolean {
  const [one, other] = [inOwnKey(a), inOwnKey(b)]
  return one.kind === other.kind && one.id === other.id
}
