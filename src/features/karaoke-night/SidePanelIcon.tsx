// The page's side panel, with the arrow that says what a press does: toward
// the panel puts it away, out of it brings it back. Kept here and not in the
// shared icons, which every page loads before its first paint.

import type { Component } from 'solid-js'

export const SidePanelIcon: Component<{ hides?: boolean }> = (props) => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="M9 4v16" />
    <path
      d={props.hides === true ? 'M16.5 9 13.5 12l3 3' : 'M13.5 9l3 3-3 3'}
    />
  </svg>
)
