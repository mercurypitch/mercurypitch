// ============================================================
// Glyphs of a room's sheets
// ============================================================

import type { Component } from 'solid-js'

/** A note: a song in the list. */
export const NoteGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M9.5 17.5V6.2l9-1.7v11" />
    <circle cx="7.2" cy="17.6" r="2.3" />
    <circle cx="16.2" cy="15.9" r="2.3" />
  </svg>
)

/** Three bars: the song on the stage. */
export const OnStageGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <path d="M6 9v6M10 5v14M14 8v8M18 10.5v3" />
  </svg>
)

/** Close: the room's sheets' own. */
export const CloseGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
  </svg>
)
