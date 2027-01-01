// Night import keeps its action sheet off room startup paths until an explicit open or external drag.
import { createSignal, lazy, onMount, Show, Suspense } from 'solid-js'
import { CHUNK_ERROR } from '@/components/chunk-error.messages'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Plus, RotateCcw } from '@/components/icons'
import { missingPartMessage, PAGE_INCOMPLETE_MESSAGE } from '@/lib/page-age'
import styles from './NightMusicImportButton.module.css'
import type { NightMusicImportController } from './useNightMusicImport'

interface NightMusicImportProps {
  controller: NightMusicImportController
}

const ActionSheet = lazy(async () =>
  import('./NightMusicImport').then(
    (module) => ({ default: module.NightMusicImport }),
    (error: unknown) => ({ default: notLoaded(error) }),
  ),
)

/** In the sheet's place, when its file did not come. It asks before it reloads:
 *  somebody may be in the middle of a song. */
const notLoaded = (error: unknown) => (props: NightMusicImportProps) => {
  const [why, setWhy] = createSignal<string>()
  onMount(() => {
    void missingPartMessage(error, PAGE_INCOMPLETE_MESSAGE).then(setWhy)
  })
  return (
    <ConfirmDialog
      open={props.controller.isOpen() && why() !== undefined}
      title="Add music"
      message={why()}
      tone="primary"
      confirmIcon={<RotateCcw />}
      confirmLabel={CHUNK_ERROR.reload}
      onConfirm={() => window.location.reload()}
      onCancel={props.controller.close}
    />
  )
}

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

export function NightMusicImport(props: NightMusicImportProps) {
  return (
    <Show when={props.controller.isOpen() || props.controller.dragging()}>
      <Suspense>
        <ActionSheet controller={props.controller} />
      </Suspense>
    </Show>
  )
}
