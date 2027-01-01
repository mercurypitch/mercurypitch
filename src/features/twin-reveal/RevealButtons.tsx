// ============================================================
// Reveal buttons — the one way on, and the small ways beside it
// ============================================================

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import { AgainIcon, ShareUpIcon } from './reveal-icons'
import styles from './RevealStage.module.css'

export interface RevealButtonsProps {
  /** The one way on, named for what it does. */
  go: string
  onGo: () => void
  share: string
  onShare?: () => void
  /** A word on what was just tapped: a link copied, a mic that is shut. */
  note?: string | null
  again: string
  /** Missing where there is nothing to play. */
  onAgain?: () => void
  /** One more small button, as the surface words and draws it. */
  more?: JSX.Element
}

export function RevealButtons(props: RevealButtonsProps): JSX.Element {
  return (
    <>
      <button
        type="button"
        class={styles.go}
        onClick={() => props.onGo()}
        data-testid="twin-reveal-go"
      >
        {props.go}
      </button>
      <div class={styles.small}>
        <Show when={props.onShare !== undefined}>
          <button
            type="button"
            onClick={() => props.onShare?.()}
            data-testid="twin-reveal-share"
          >
            <ShareUpIcon />
            {props.share}
          </button>
        </Show>
        <Show when={props.onAgain !== undefined}>
          <button
            type="button"
            onClick={() => props.onAgain?.()}
            data-testid="twin-reveal-again"
          >
            <AgainIcon />
            {props.again}
          </button>
        </Show>
        {props.more}
      </div>
      {/* In the tree before there is anything to say, or the line is never
          announced: a link reaching the clipboard is silent. */}
      <p class={styles.note} role="status" data-testid="twin-reveal-note">
        <Show when={props.note}>{(note) => <span>{note()}</span>}</Show>
      </p>
    </>
  )
}
