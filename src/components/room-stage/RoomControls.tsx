// ============================================================
// The phone rooms' buttons, and their choice of two or three words
// ============================================================
//
// One filled button to a screen, light with dark ink and a short label. All
// others are a thin line or a word alone (maff, 24 Dec 2026). A choice
// between a few words is one track with one light that slides to the word.

import type { Component, JSX } from 'solid-js'
import { For } from 'solid-js'
import styles from './room-controls.module.css'

interface RoomButtonProps {
  kind: 'main' | 'line' | 'word'
  onClick: () => void
  /** Where the words alone don't say it. */
  label?: string
  disabled?: boolean
  testId?: string
  class?: string
  children: JSX.Element
}

export const RoomButton: Component<RoomButtonProps> = (props) => (
  <button
    type="button"
    class={`${styles.button} ${styles[props.kind]} ${props.class ?? ''}`}
    aria-label={props.label}
    disabled={props.disabled}
    data-testid={props.testId}
    onClick={() => props.onClick()}
  >
    {props.children}
  </button>
)

interface ChoiceTrackProps<T extends string> {
  label: string
  choices: readonly { readonly value: T; readonly word: string }[]
  value: T
  onChoose: (value: T) => void
  testId?: string
}

export function ChoiceTrack<T extends string>(
  props: ChoiceTrackProps<T>,
): JSX.Element {
  let track: HTMLDivElement | undefined
  const at = (): number =>
    Math.max(
      0,
      props.choices.findIndex(({ value }) => value === props.value),
    )
  // One stop for Tab, and the arrows move the choice, as a radio group does.
  const step = (event: KeyboardEvent): void => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      event.key
    ]
    if (by === undefined) return
    event.preventDefault()
    const count = props.choices.length
    const next = (at() + by + count) % count
    props.onChoose(props.choices[next]!.value)
    track?.querySelectorAll('button')[next]?.focus()
  }
  return (
    <div
      ref={track}
      class={styles.track}
      style={{ '--rs-count': props.choices.length, '--rs-chosen': at() }}
      role="radiogroup"
      aria-label={props.label}
      data-testid={props.testId}
      onKeyDown={step}
    >
      <span class={styles.light} aria-hidden="true" />
      <For each={props.choices}>
        {(choice) => (
          <button
            type="button"
            class={styles.choice}
            role="radio"
            aria-checked={choice.value === props.value}
            tabIndex={choice.value === props.value ? 0 : -1}
            onClick={() => props.onChoose(choice.value)}
          >
            {choice.word}
          </button>
        )}
      </For>
    </div>
  )
}
