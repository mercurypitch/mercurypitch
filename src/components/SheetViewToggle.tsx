// ============================================================
// SheetViewToggle — in-flow Melody / Notation segmented control
// ============================================================

import type { Component } from 'solid-js'
import { Music, MusicBoard } from '@/components/icons'
import { PRACTICE_VIEW } from './practice-view.messages'
import styles from './SheetViewToggle.module.css'

interface SheetViewToggleProps {
  /** true when the sheet-music view is active */
  active: () => boolean
  onToggle: (sheet: boolean) => void
}

export const SheetViewToggle: Component<SheetViewToggleProps> = (props) => {
  return (
    <div
      class={styles.toggle}
      role="group"
      aria-label={PRACTICE_VIEW.views}
      data-tour="view.sheet-toggle"
    >
      <button
        type="button"
        class={styles.btn}
        classList={{ [styles.btnActive]: !props.active() }}
        aria-pressed={!props.active()}
        title={PRACTICE_VIEW.melodyTip}
        onClick={() => props.onToggle(false)}
      >
        <MusicBoard />
        <span class={styles.label}>{PRACTICE_VIEW.melody}</span>
      </button>
      <button
        type="button"
        class={styles.btn}
        classList={{ [styles.btnActive]: props.active() }}
        aria-pressed={props.active()}
        title={PRACTICE_VIEW.notationTip}
        onClick={() => props.onToggle(true)}
      >
        <Music />
        <span class={styles.label}>{PRACTICE_VIEW.notation}</span>
      </button>
    </div>
  )
}
