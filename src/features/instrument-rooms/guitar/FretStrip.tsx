// ============================================================
// The fret strip: where on the neck the hand is
// ============================================================
//
// The highway says which string and which fret; the strip says where that
// lies. A picture of the neck, not a row of buttons, and the highway's own
// numbers say the same to a screen reader's player.

import type { Component } from 'solid-js'
import { For } from 'solid-js'
import styles from './guitar-room.module.css'

export const FretStrip: Component<{
  last: number
  now: readonly number[]
}> = (props) => (
  <div class={styles.strip} aria-hidden="true" data-testid="guitar-frets">
    <For each={Array.from({ length: props.last + 1 }, (_, fret) => fret)}>
      {(fret) => <span data-now={props.now.includes(fret)}>{fret}</span>}
    </For>
  </div>
)
