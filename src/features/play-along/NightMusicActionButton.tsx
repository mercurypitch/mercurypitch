// One thing the Add music dialog can do: its button, and under it what a press costs or replaces.
import type { JSX } from 'solid-js'
import { createUniqueId, Show } from 'solid-js'
import styles from './NightMusicImport.module.css'

export function NightMusicActionButton(props: {
  label: string
  /** Empty where the label says it all. */
  note: string
  /** The one filled button of this step. */
  main: boolean
  disabled: boolean
  onPress: () => void
  /** The press that clears the way, where there is one. */
  children?: JSX.Element
}) {
  const noteId = createUniqueId()
  return (
    <div class={styles.action}>
      <button
        class={styles.pill}
        classList={{ [styles.main]: props.main }}
        type="button"
        disabled={props.disabled}
        aria-describedby={props.note === '' ? undefined : noteId}
        onClick={() => props.onPress()}
      >
        {props.label}
      </button>
      <div class={styles.noteLine}>
        <Show when={props.note}>
          <p id={noteId}>{props.note}</p>
        </Show>
        {props.children}
      </div>
    </div>
  )
}
