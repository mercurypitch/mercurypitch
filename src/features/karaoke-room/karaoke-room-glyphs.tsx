// ============================================================
// The Karaoke room's own glyph
// ============================================================
//
// Find by singing's, which the library sheet and the find sheet share. The
// note, the song on stage and the close are every room's
// (components/room-stage/room-sheet-glyphs.tsx).

import type { Component } from 'solid-js'

/**
 * A voice finding its song: a mouth's sound wave rising into a note. The
 * Songs sheet's Find by singing row.
 */
export const SingFindGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M3.5 13.5c1.2-2.4 2.4-2.4 3.6 0s2.4 2.4 3.6 0" />
    <path d="M15.2 17.1V7.5l5-1v9.1" />
    <circle cx="13.3" cy="17.1" r="1.9" />
    <circle cx="18.3" cy="15.6" r="1.9" />
  </svg>
)
