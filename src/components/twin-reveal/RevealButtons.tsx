// ============================================================
// Reveal buttons — the one way on, and the small ways beside it
// ============================================================

import type { JSX } from 'solid-js'
import { createEffect, createSignal, createUniqueId, onCleanup, Show, } from 'solid-js'
import { AgainIcon, ShareUpIcon } from './reveal-icons'
import styles from './RevealStage.module.css'

/** A passing word is there for this long: it lies over the card on a low phone. */
export const NOTE_MS = 5000

export interface RevealButtonsProps {
  /** The one way on, named for what it does. */
  go: string
  /** What it takes, small under it. */
  takes?: string
  onGo: () => void
  share: string
  onShare?: () => void
  /** A word on what was just tapped, gone again after a moment: a link copied. */
  note?: string | null
  /** What keeps the way on shut, there for as long as it does. */
  trouble?: string | null
  again: string
  /** Missing where there is nothing to play. */
  onAgain?: () => void
  /** One more small button, as the surface words and draws it. */
  more?: JSX.Element
}

export function RevealButtons(props: RevealButtonsProps): JSX.Element {
  const takesId = createUniqueId()
  const [passing, setPassing] = createSignal<string | null>(null)
  createEffect(() => {
    const note = props.note ?? null
    setPassing(note)
    if (note === null) return
    const over = setTimeout(() => setPassing(null), NOTE_MS)
    onCleanup(() => clearTimeout(over))
  })

  return (
    <>
      <button
        type="button"
        class={styles.go}
        aria-describedby={props.takes === undefined ? undefined : takesId}
        onClick={() => props.onGo()}
        data-testid="twin-reveal-go"
      >
        {props.go}
      </button>
      <Show when={props.takes}>
        {(takes) => (
          <p id={takesId} class={styles.takes}>
            {takes()}
          </p>
        )}
      </Show>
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
        <Show when={props.trouble ?? passing()}>
          {(note) => <span>{note()}</span>}
        </Show>
      </p>
    </>
  )
}
