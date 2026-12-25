// Night import keeps its action sheet off room startup paths until an explicit open or external drag.
import { lazy, Show, Suspense } from 'solid-js'
import { Plus } from '@/components/icons'
import styles from './NightMusicImportButton.module.css'
import type { NightMusicImportController } from './useNightMusicImport'

const ActionSheet = lazy(async () => {
  const module = await import('./NightMusicImport')
  return { default: module.NightMusicImport }
})

export function NightMusicImportButton(props: {
  onClick: (press: MouseEvent) => void
  /** The room's own button look: this one brings no box of its own, so it
   *  stands in a room's bar as one of that room's buttons. */
  class: string
  iconOnly?: boolean
}) {
  return (
    <button
      type="button"
      class={`${styles.trigger} ${props.class}`}
      classList={{ [styles.iconOnly]: props.iconOnly }}
      aria-label="Add music"
      aria-haspopup="dialog"
      title="Add music"
      onClick={(press) => props.onClick(press)}
      data-add-music
      data-testid="night-add-music"
    >
      <Plus size={16} />
      <span class={styles.triggerLabel}>Add music</span>
    </button>
  )
}

export function NightMusicImport(props: {
  controller: NightMusicImportController
}) {
  return (
    <Show when={props.controller.isOpen() || props.controller.dragging()}>
      <Suspense>
        <ActionSheet controller={props.controller} />
      </Suspense>
    </Show>
  )
}
