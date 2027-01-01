// ============================================================
// Reveal icons — share, and play it again, as mockup B draws them
// ============================================================

import type { JSX } from 'solid-js'

function Icon(props: { children: JSX.Element }): JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {props.children}
    </svg>
  )
}

export function AgainIcon(): JSX.Element {
  return (
    <Icon>
      <path d="M5 12a7 7 0 1 0 2.3-5.2" />
      <path d="M4.5 4.5v4h4" />
    </Icon>
  )
}

export function ShareUpIcon(): JSX.Element {
  return (
    <Icon>
      <path d="M12 15V4M8 7.5L12 3.5l4 4" />
      <path d="M6 11.5v7.5h12v-7.5" />
    </Icon>
  )
}
