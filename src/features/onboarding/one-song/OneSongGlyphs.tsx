// ============================================================
// One song: its own small icons
// ============================================================
//
// The rooms wear the app's icons (src/components/icons.tsx). These are the
// few it does not have: what a guest's phone sends up to the TV, a song, and
// people at a party. Each is labelled by its button.

import type { JSX } from 'solid-js'

function Glyph(props: { filled?: boolean; children: JSX.Element }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill={props.filled === true ? 'currentColor' : 'none'}
      stroke={props.filled === true ? 'none' : 'currentColor'}
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {props.children}
    </svg>
  )
}

export const SongGlyph = () => (
  <Glyph>
    <path d="M9 18V6l10-2v12" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="16.5" cy="16" r="2.5" />
  </Glyph>
)

export const PeopleGlyph = () => (
  <Glyph>
    <circle cx="9" cy="8" r="3" />
    <path d="M3.5 19c.4-3.3 2.6-5 5.5-5s5.1 1.7 5.5 5M15.5 5.300a3 3 0 0 1 0 5.400M17.5 14.300c1.8.7 2.8 2.3 3 4.7" />
  </Glyph>
)

export const HeartGlyph = () => (
  <Glyph filled>
    <path d="M12 20S4 14.8 4 9.200A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.200C20 14.8 12 20 12 20z" />
  </Glyph>
)

export const StarGlyph = () => (
  <Glyph filled>
    <path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.400L12 16.300l-4.8 2.6 1-5.4-4-3.8 5.4-.7z" />
  </Glyph>
)

export const BoltGlyph = () => (
  <Glyph filled>
    <path d="M13 3L5 13.500h6L10 21l8-10.500h-6z" />
  </Glyph>
)

/** The app's microphone with a stroke through it. */
export const MicOffGlyph = () => (
  <Glyph>
    <path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z" />
    <path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6M4 4l16 16" />
  </Glyph>
)

export const NextGlyph = () => (
  <Glyph>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Glyph>
)
