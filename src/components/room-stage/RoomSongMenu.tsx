// ============================================================
// The menu of a song that can be removed: three dots, and one item
// ============================================================

import type { Component } from 'solid-js'
import { Show } from 'solid-js'
import styles from './room-sheet.module.css'

/** Three dots: a song's menu. */
const MoreGlyph: Component = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="6" cy="12" r="1.7" />
    <circle cx="12" cy="12" r="1.7" />
    <circle cx="18" cy="12" r="1.7" />
  </svg>
)

export interface RoomSongMenuProps {
  /** The song's name, for the menu. */
  name: string
  /** What the dots say to a screen reader. */
  moreLabel: string
  removeLabel: string
  open: boolean
  onToggle: () => void
  onClose: () => void
  onRemove: () => void
}

export const RoomSongMenu: Component<RoomSongMenuProps> = (props) => {
  let more: HTMLButtonElement | undefined
  return (
    <>
      <button
        ref={more}
        type="button"
        class={styles.songMore}
        aria-label={props.moreLabel}
        aria-haspopup="menu"
        aria-expanded={props.open}
        onClick={() => props.onToggle()}
      >
        <MoreGlyph />
      </button>
      <Show when={props.open}>
        <div class={styles.songMenu} role="menu" aria-label={props.name}>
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
            {props.removeLabel}
          </button>
        </div>
      </Show>
    </>
  )
}
