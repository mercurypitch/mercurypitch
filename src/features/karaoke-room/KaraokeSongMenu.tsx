// ============================================================
// A song of the singer's own, its menu: Remove from this phone
// ============================================================
//
// Plan S8 §3, §6.4: each of the singer's own songs in the library sheet has
// one menu item, which removes it from this phone. Every build that lists
// such a song keeps it, a build without Cloud among them: a phone can hold
// songs a build with Cloud made, and the owner decided that they keep their
// Remove there. So the menu lives outside the Stage 2 modules, and the
// sheet asks first and says how a song is removed (KaraokeLibrarySheet.tsx).

import type { Component } from 'solid-js'
import { Show } from 'solid-js'
import { deviceNoun } from '@/lib/device-noun'
import { KARAOKE_ROOM } from './karaoke-room.messages'
import styles from './karaoke-room.module.css'
import type { RoomSong } from './karaoke-room-library'

/** Three dots: a song's menu. */
const MoreGlyph: Component = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="6" cy="12" r="1.7" />
    <circle cx="12" cy="12" r="1.7" />
    <circle cx="18" cy="12" r="1.7" />
  </svg>
)

export interface OwnSongMenuProps {
  song: RoomSong
  open: boolean
  onToggle: () => void
  onClose: () => void
  /** Remove was pressed. */
  onRemove: () => void
}

/** A song of the singer's own, its menu: one item, which removes it. */
export const OwnSongMenu: Component<OwnSongMenuProps> = (props) => {
  let more: HTMLButtonElement | undefined
  return (
    <>
      <button
        ref={more}
        type="button"
        class={styles.songMore}
        aria-label={KARAOKE_ROOM.moreFor({ title: props.song.title })}
        aria-haspopup="menu"
        aria-expanded={props.open}
        onClick={() => props.onToggle()}
      >
        <MoreGlyph />
      </button>
      <Show when={props.open}>
        <div class={styles.songMenu} role="menu" aria-label={props.song.title}>
          <button
            type="button"
            role="menuitem"
            class={styles.songMenuItem}
            onClick={() => {
              props.onClose()
              // The item is gone with its menu. The question Remove opens
              // gives the focus back to what had it, so the dots take it.
              more?.focus({ preventScroll: true })
              props.onRemove()
            }}
          >
            {KARAOKE_ROOM.removeFrom(deviceNoun())}
          </button>
        </div>
      </Show>
    </>
  )
}
