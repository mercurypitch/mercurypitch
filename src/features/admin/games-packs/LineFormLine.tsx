// ============================================================
// LineFormLine — Orbital wire, circle icon nodes, and inline errors
// ============================================================
//
// SolidJS counterpart to /games/collections' TokenCircles LineForm primitives:
//   - 34px circular icon nodes linked by an animated vertical wire
//   - :focus-within lighting up the active node and underline
//   - Field-scoped inline errors with crisp icon glyph and aria-describedby id

import type { JSX } from 'solid-js'
import { Match, Show, Switch } from 'solid-js'
import styles from './LineFormLine.module.css'

export type LineNodeIcon =
  | 'question'
  | 'options'
  | 'answer'
  | 'number'
  | 'hint'
  | 'note'
  | 'stance'

export function autoSizeTextarea(el: HTMLTextAreaElement): void {
  el.style.height = 'auto'
  el.style.height = `${Math.max(36, el.scrollHeight)}px`
}

export function syncAllTextareas(root: ParentNode | undefined): void {
  if (root === undefined) return
  const areas = root.querySelectorAll<HTMLTextAreaElement>('textarea')
  for (let i = 0; i < areas.length; i += 1) {
    const area = areas[i]
    if (area !== undefined) autoSizeTextarea(area)
  }
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function focusFieldById(id: string): void {
  const el = document.getElementById(id)
  if (el === null) return
  if (typeof el.scrollIntoView === 'function') {
    el.focus({ preventScroll: true })
    el.scrollIntoView({
      block: 'nearest',
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
    return
  }
  el.focus()
}

export function handleRadioKeyDown<T extends string>(
  event: KeyboardEvent,
  values: readonly T[],
  current: T,
  onSelect: (next: T) => void,
): void {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const idx = values.indexOf(current)
  if (idx === -1) return
  let nextIdx = -1
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    nextIdx = (idx + 1) % values.length
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    nextIdx = (idx - 1 + values.length) % values.length
  } else if (event.key === 'Home') {
    nextIdx = 0
  } else if (event.key === 'End') {
    nextIdx = values.length - 1
  }
  if (nextIdx === -1) return
  event.preventDefault()
  const nextVal = values[nextIdx]
  if (nextVal !== undefined && nextVal !== current) onSelect(nextVal)
  const target = event.currentTarget as HTMLElement | null
  const group = target?.closest('[role="radiogroup"]')
  const radios = group?.querySelectorAll<HTMLElement>('[role="radio"]')
  radios?.[nextIdx]?.focus()
}

export function ErrorGlyph(): JSX.Element {
  return (
    <svg
      class={styles.lfErrIc}
      viewBox="0 0 16 16"
      width="15"
      height="15"
      aria-hidden="true"
    >
      <circle
        cx="8"
        cy="8"
        r="6.5"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      />
      <path
        d="M8 4.7v4"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
      />
      <circle cx="8" cy="11.3" r="0.85" fill="currentColor" />
    </svg>
  )
}

function NodeIcon(props: { name: LineNodeIcon }): JSX.Element {
  return (
    <Switch>
      <Match when={props.name === 'question'}>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <path
            d="M7.4 7.3a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.1-2.6 3.8"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
          />
          <circle cx="10" cy="15.2" r="1" fill="currentColor" />
        </svg>
      </Match>
      <Match when={props.name === 'options'}>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <path
            d="M4.5 6.5h11M4.5 10.5h11M4.5 14.5h7"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
          />
        </svg>
      </Match>
      <Match when={props.name === 'answer'}>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <path
            d="M4.5 10.5l3.6 3.6 7.4-7.8"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </Match>
      <Match when={props.name === 'number'}>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <path
            d="M4 13.5h12M6.5 10.5v3M10 8v5.5M13.5 10.5v3"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          />
        </svg>
      </Match>
      <Match when={props.name === 'hint'}>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <path
            d="M10 3.5a4.5 4.5 0 0 0-2.5 8.2v1.6h5v-1.6A4.5 4.5 0 0 0 10 3.5zM8 16h4"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </Match>
      <Match when={props.name === 'note'}>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <path
            d="M5 4.5h10a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zM7 8.2h6M7 11.6h4.5"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          />
        </svg>
      </Match>
      <Match when={props.name === 'stance'}>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <path
            d="M4 7h12M12.5 4l3.5 3-3.5 3M16 13H4M7.5 10L4 13l3.5 3"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </Match>
    </Switch>
  )
}

export interface OrbitalLineProps {
  icon: LineNodeIcon
  answered: boolean
  error?: string
  errorId?: string
  reveal?: boolean
  children: JSX.Element
}

export function OrbitalLine(props: OrbitalLineProps): JSX.Element {
  const hasError = (): boolean =>
    props.error !== undefined && props.error !== ''

  return (
    <div
      class={styles.lfLine}
      classList={{
        [styles.lfLineAnswered]: props.answered,
        [styles.lfLineWrong]: hasError(),
        [styles.lfReveal]: props.reveal === true,
      }}
    >
      <span class={styles.lfWire} aria-hidden="true">
        <i />
      </span>
      <span class={styles.lfMark} aria-hidden="true">
        <NodeIcon name={props.icon} />
      </span>
      <div class={styles.lfContent}>
        {props.children}
        <Show when={hasError()}>
          <p id={props.errorId} class={styles.lfError} role="alert">
            <ErrorGlyph />
            <span>{props.error}</span>
          </p>
        </Show>
      </div>
    </div>
  )
}
