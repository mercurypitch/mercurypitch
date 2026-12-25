// ============================================================
// The Piano and Guitar rooms' glyphs
// ============================================================
//
// Drawn on one grid of 24 with one line of 1.8, so they stand beside the
// shell's own (apps/mercurypitch icons.tsx).

import type { JSX, ParentComponent } from 'solid-js'

const Line: ParentComponent = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    {props.children}
  </svg>
)

const Solid: ParentComponent = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    {props.children}
  </svg>
)

export const PlayGlyph = (): JSX.Element => (
  <Solid>
    <path d="M8.5 5.6c0-.9 1-1.5 1.8-1l9 6.2c.7.5.7 1.6 0 2.1l-9 6.4c-.8.5-1.8 0-1.8-1z" />
  </Solid>
)

export const PauseGlyph = (): JSX.Element => (
  <Solid>
    <rect x="6.5" y="5" width="4" height="14" rx="1.4" />
    <rect x="13.5" y="5" width="4" height="14" rx="1.4" />
  </Solid>
)

export const StopGlyph = (): JSX.Element => (
  <Solid>
    <rect x="6.5" y="6.5" width="11" height="11" rx="2.2" />
  </Solid>
)

/** A letter over a key: the names of the notes. */
export const NamesGlyph = (): JSX.Element => (
  <Line>
    <path d="M7.5 11.5 12 3.5l4.5 8M9.2 8.600h5.6" />
    <path d="M4.5 15.500h15v5h-15zM9.5 15.500v5M14.5 15.500v5" />
  </Line>
)

export const LeftGlyph = (): JSX.Element => (
  <Line>
    <path d="M14.5 6 8.5 12l6 6" />
  </Line>
)

export const RightGlyph = (): JSX.Element => (
  <Line>
    <path d="M9.5 6l6 6-6 6" />
  </Line>
)

/** The room listens. */
export const MicGlyph = (): JSX.Element => (
  <Line>
    <rect x="9" y="3.500" width="6" height="11" rx="3" />
    <path d="M5.8 11.500a6.200 6.200 0 0 0 12.400 0M12 17.700v2.800" />
  </Line>
)

/** The room does not listen. */
export const MicOffGlyph = (): JSX.Element => (
  <Line>
    <path d="M15 9.500v-3a3 3 0 0 0-5.700-1.300M9 9.500v2a3 3 0 0 0 4.500 2.600" />
    <path d="M5.8 11.500a6.200 6.200 0 0 0 9.700 5.100M18.2 11.500c0 .9-.2 1.700-.5 2.500M12 17.700v2.800M4.500 4.500l15 15" />
  </Line>
)

export const FileGlyph = (): JSX.Element => (
  <Line>
    <path d="M12 5.500v13M5.5 12h13" />
  </Line>
)

export const DrumsGlyph = (): JSX.Element => (
  <Line>
    <ellipse cx="12" cy="9" rx="7.5" ry="3" />
    <path d="M4.5 9v6.500c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V9" />
  </Line>
)
