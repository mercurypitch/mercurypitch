// ============================================================
// LoopControls — the Set-A / Set-B / toggle / clear button cluster, shared by
// the Singing, Piano and Compose control bars (which each carried an identical
// copy). Renders into the surrounding control bar; styling comes from the
// shared control-bar.module.css.
// ============================================================

import type { Component } from 'solid-js'
import { Show } from 'solid-js'
import { CONTROL_BAR } from './control-bar.messages'
import styles from './control-bar.module.css'
import { IconClear, IconLoopPoint, IconRepeat } from './icons'

interface LoopControlsProps {
  loopEnabled: () => boolean
  loopA: () => number
  loopB: () => number
  onSetLoopA: () => void
  onSetLoopB: () => void
  onToggleLoop: () => void
  onClearLoop: () => void
  /** Singing emphasises the B button with an extra accent class. */
  emphasizeB?: boolean
}

// Whether a point is set, and whether the loop is running, were carried by a
// tint on the button and nothing else — so the ARIA snapshot read the same
// before and after pressing one. aria-pressed is what says it out loud.
export const LoopControls: Component<LoopControlsProps> = (props) => {
  return (
    <>
      <button
        type="button"
        class={styles.btn}
        classList={{ [styles.active]: props.loopA() > 0 }}
        data-testid="loop-a-btn"
        title={CONTROL_BAR.setLoopStart}
        aria-label={CONTROL_BAR.setLoopStart}
        aria-pressed={props.loopA() > 0}
        onClick={() => props.onSetLoopA()}
      >
        <IconLoopPoint label="A" set={props.loopA() > 0} />
      </button>
      <button
        type="button"
        class={styles.btn}
        classList={{
          [styles.active]: props.loopB() > 0,
          [styles.loopBtnB]: (props.emphasizeB ?? false) && props.loopB() > 0,
        }}
        data-testid="loop-b-btn"
        title={CONTROL_BAR.setLoopEnd}
        aria-label={CONTROL_BAR.setLoopEnd}
        aria-pressed={props.loopB() > 0}
        onClick={() => props.onSetLoopB()}
      >
        <IconLoopPoint label="B" set={props.loopB() > 0} />
      </button>
      <Show when={props.loopA() > 0 && props.loopB() > 0}>
        <button
          type="button"
          class={styles.btn}
          classList={{ [styles.active]: props.loopEnabled() }}
          data-testid="loop-toggle-btn"
          aria-pressed={props.loopEnabled()}
          title={
            props.loopEnabled()
              ? CONTROL_BAR.disableLoop
              : CONTROL_BAR.enableLoop
          }
          aria-label={
            props.loopEnabled()
              ? CONTROL_BAR.disableLoop
              : CONTROL_BAR.enableLoop
          }
          onClick={() => props.onToggleLoop()}
        >
          <IconRepeat />
        </button>
        <button
          type="button"
          class={styles.btn}
          data-testid="loop-clear-btn"
          title={CONTROL_BAR.clearLoop}
          aria-label={CONTROL_BAR.clearLoop}
          onClick={() => props.onClearLoop()}
        >
          <IconClear />
        </button>
      </Show>
    </>
  )
}
