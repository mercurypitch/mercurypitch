// ============================================================
// LyricsTrialBar: the stage's header while other lyrics are tried
// ============================================================
//
// It has the header's place and height, so the words lose no room, and the
// song's controls stay where they are: a singer hears whether the lyrics fit
// while the song plays on. The way back says whose lyrics it brings: at the
// header's end an arrow, or "Back", leaves the stage.

import type { Component } from 'solid-js'
import { createSignal, onCleanup, onMount } from 'solid-js'
import { CHANGE_LYRICS } from '@/components/change-lyrics.messages'
import type { TriedLyrics } from '@/lib/lyrics-change'
import { shownArtistName, shownSongName } from '@/lib/saved-names'
import styles from './ChangeLyrics.module.css'
import { aboutLyrics } from './ChangeLyricsSheet'

interface LyricsTrialBarProps {
  ref: (el: HTMLDivElement) => void
  /** The header's own class: its box is the one the words are placed under. */
  class: string
  tried: TriedLyrics
  /** The song's length in seconds. */
  songSec: number
  /** The song's own lyrics again. */
  onOld: () => void
  /** Done once they are kept, or can't be. */
  onKeep: () => Promise<void>
}

export const LyricsTrialBar: Component<LyricsTrialBarProps> = (props) => {
  let keep: HTMLButtonElement | undefined
  // The sheet gives the focus back to the button that opened it, which this
  // bar has taken the place of. A remote and a keyboard go on from here.
  onMount(() => {
    const timer = setTimeout(() => keep?.focus({ preventScroll: true }), 0)
    onCleanup(() => clearTimeout(timer))
  })
  // The bar stays until the lyrics are stored, a blink on most devices: then
  // there is nothing more to choose.
  const [keeping, setKeeping] = createSignal(false)
  const old = (): void => {
    if (!keeping()) props.onOld()
  }
  const keepThem = async (): Promise<void> => {
    if (keeping()) return
    setKeeping(true)
    await props.onKeep()
    setKeeping(false)
  }
  // The title first, as in the header: on a phone the end is cut.
  const name = (): string =>
    [shownSongName(props.tried.title), shownArtistName(props.tried.artist)]
      .filter((part) => part !== '')
      .join(' · ')

  return (
    <div
      ref={(el) => props.ref(el)}
      class={`${props.class} ${styles.trial}`}
      data-testid="lyrics-trial"
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.stopPropagation()
        old()
      }}
    >
      <button type="button" class={styles.old} onClick={old}>
        {CHANGE_LYRICS.old}
      </button>
      <div class={styles.tried} role="status">
        <span class={styles.triedName}>{name()}</span>
        <span class={styles.triedAbout}>
          {aboutLyrics(props.tried, props.songSec)}
        </span>
      </div>
      <button
        ref={keep}
        type="button"
        class={styles.keep}
        aria-busy={keeping()}
        onClick={() => void keepThem()}
      >
        {CHANGE_LYRICS.keep}
      </button>
    </div>
  )
}
