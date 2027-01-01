// ============================================================
// Word times, on or off — the Karaoke stage's way back to a song's old timing
// ============================================================
//
// The studio's word times are one version of a song's lyrics
// (word-times-lyrics.ts), on top of the ones the song had. The desktop mixer
// lists every version in its menu. The Karaoke stage has one switch for this
// one: off is the version the singer came from, or the one made last when the
// song opened with its word times on.
//
// What a singer did by hand on these very lyrics has to outlive a tap, so a
// song with such work has no switch here. Repeats are marked on the rows of one
// version, and in another they would stand on other lines. A tap-along that is
// half done is dropped when the version changes.
//
// Tests: word-times-switch.test.ts

import type { Accessor } from 'solid-js'
import type { LyricsVersion, LyricsVersionKind } from '@/lib/lyrics-versions'
import { findVersion } from '@/lib/lyrics-versions'

export interface WordTimesSwitch {
  /** The song has word times, another timing to go back to, and no work of
   *  the singer's that a change would spoil. */
  available: () => boolean
  on: () => boolean
  toggle: () => void
}

/** One mixer's switch: it remembers, so each song needs its own. */
export function createWordTimesSwitch(lyrics: {
  versions: Accessor<LyricsVersion[]>
  activeKind: Accessor<LyricsVersionKind | null>
  hasHandWork: Accessor<boolean>
  switchTo: (kind: LyricsVersionKind) => void
}): WordTimesSwitch {
  let cameFrom: LyricsVersionKind | undefined
  const others = () => lyrics.versions().filter((v) => v.kind !== 'word-times')
  const on = (): boolean => lyrics.activeKind() === 'word-times'

  return {
    available: () =>
      !lyrics.hasHandWork() &&
      others().length > 0 &&
      others().length < lyrics.versions().length,
    on,
    toggle: () => {
      if (!on()) {
        cameFrom = lyrics.activeKind() ?? undefined
        lyrics.switchTo('word-times')
        return
      }
      const newest = others().reduce<LyricsVersion | undefined>(
        (best, v) =>
          best === undefined || v.createdAt > best.createdAt ? v : best,
        undefined,
      )
      const back = findVersion(others(), cameFrom) ?? newest
      if (back !== undefined) lyrics.switchTo(back.kind)
    },
  }
}
