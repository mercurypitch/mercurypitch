// ============================================================
// ClosestSongRow — "Closest match: band · title", one tap to search with it
// ============================================================
//
// For a song whose file name names no song for certain (find-song.ts): the
// app says which one it comes closest to, and never uses its lyrics unasked.
// Shared by the lyrics finders of the stage, the studio and Jam.

import type { ClosestSong } from '@/lib/song-name/find-song'
import { ADD_LYRICS } from './add-lyrics.messages'
import styles from './ClosestSongRow.module.css'
import { MagnifyingGlass } from './icons'

export interface ClosestSongRowProps {
  song: ClosestSong
  /** Search with "Artist - Title", as if it had been typed. */
  onSearch: (query: string) => void
}

export function ClosestSongRow(props: ClosestSongRowProps) {
  return (
    <button
      type="button"
      class={styles.row}
      data-testid="closest-song"
      onClick={() =>
        props.onSearch(`${props.song.artist} - ${props.song.title}`)
      }
    >
      <MagnifyingGlass />
      <span class={styles.words}>
        <span class={styles.label}>{ADD_LYRICS.closest}</span>
        <span class={styles.song}>
          {props.song.artist} · {props.song.title}
        </span>
      </span>
    </button>
  )
}
