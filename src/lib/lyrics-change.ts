// What the Karaoke stage needs to change a song's lyrics: the search and its
// end, lyrics tried on the stage, and the ones the song had before. Made by
// useStemMixerLyricsController, drawn by ChangeLyricsSheet and LyricsTrialBar.

import type { Accessor } from 'solid-js'
import type { LyricsSearchMatch } from './lrclib-record'

/** What is being tried, for the stage's header. */
export interface TriedLyrics {
  readonly artist: string
  readonly title: string
  readonly timed: boolean
  /** The record's length in seconds, where it is known. */
  readonly duration?: number
}

export interface LyricsChange {
  /** The song has lyrics: they are changed, not found. */
  has: Accessor<boolean>
  /** Look for the song by its name, and show what LRCLIB has. */
  search: () => void
  /** How the last search ended; null while none has. */
  searchEnd: Accessor<'found' | 'nothing' | 'unreachable' | null>
  /** The id of the result whose lyrics the song has, if one has them. */
  inUse: Accessor<number | null>
  /** The lyrics on the stage that are not the song's yet. */
  tried: Accessor<TriedLyrics | null>
  /** False when LRCLIB did not hand the lyrics over, and the singer was told. */
  tryMatch: (match: LyricsSearchMatch) => Promise<boolean>
  tryOwn: (own: {
    text: string
    format: 'txt' | 'lrc'
    filename: string
  }) => void
  /** True once they are stored. When they can't be, the singer was told. */
  keep: () => Promise<boolean>
  /** The song's own again. Also calls off a result still on its way. */
  drop: () => void
  /** The lyrics before these are one tap away. */
  hasEarlier: Accessor<boolean>
  bringBack: () => void
}
