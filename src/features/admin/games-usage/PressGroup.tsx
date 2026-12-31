// ============================================================
// PressGroup — pick one of a few, as a row of buttons
// ============================================================

import type { JSX } from 'solid-js'
import { For } from 'solid-js'
import styles from '../AdminGamesPage.module.css'

export interface PressGroupProps<Id extends string> {
  /** What is being picked, for screen readers. */
  label: string
  options: readonly { readonly id: Id; readonly label: string }[]
  chosen: Id
  onChoose: (id: Id) => void
}

export function PressGroup<Id extends string>(
  props: PressGroupProps<Id>,
): JSX.Element {
  return (
    <div
      class={`${styles.filterTrack} ${styles.filterTrackInline}`}
      role="group"
      aria-label={props.label}
    >
      <For each={props.options}>
        {(option) => (
          <button
            type="button"
            class={styles.filterSeg}
            classList={{ [styles.filterSegActive]: props.chosen === option.id }}
            aria-pressed={props.chosen === option.id}
            onClick={() => props.onChoose(option.id)}
          >
            {option.label}
          </button>
        )}
      </For>
    </div>
  )
}
