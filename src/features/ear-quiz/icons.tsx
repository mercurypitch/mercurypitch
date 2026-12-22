// ============================================================
// Ear Quiz — its few icons
// ============================================================
//
// The page's own, as the Voice Mirror keeps its own: the app's set
// (src/components/icons.tsx) is one 48 KB module, and this page's first
// paint would carry all of it for a handful of glyphs.

import type { JSX } from 'solid-js'

interface IconProps {
  size?: number
}

function Glyph(props: IconProps & { children: JSX.Element }): JSX.Element {
  return (
    <svg
      width={props.size ?? 20}
      height={props.size ?? 20}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {props.children}
    </svg>
  )
}

export function IconCheck(props: IconProps): JSX.Element {
  return (
    <Glyph size={props.size}>
      <path d="M5 12.6 9.8 17.4 19 7.4" />
    </Glyph>
  )
}

export function IconCross(props: IconProps): JSX.Element {
  return (
    <Glyph size={props.size}>
      <path d="M6.4 6.4 17.6 17.6M17.6 6.4 6.4 17.6" />
    </Glyph>
  )
}

/** Back to the start of the sound. */
export function IconAgain(props: IconProps): JSX.Element {
  return (
    <Glyph size={props.size}>
      <path d="M4.6 12a7.6 7.6 0 1 0 2.5-5.6L4.6 8.6" />
      <path d="M4.4 4.4v4.4h4.4" />
    </Glyph>
  )
}

export function IconShare(props: IconProps): JSX.Element {
  return (
    <Glyph size={props.size}>
      <path d="M12 14.6V4.2M8.3 7.6 12 3.9l3.7 3.7" />
      <path d="M5.6 12.4v5.4a2.4 2.4 0 0 0 2.4 2.4h8a2.4 2.4 0 0 0 2.4-2.4v-5.4" />
    </Glyph>
  )
}

export function IconLink(props: IconProps): JSX.Element {
  return (
    <Glyph size={props.size}>
      <path d="M10.2 13.8a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.1 1.1" />
      <path d="M13.8 10.2a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.1-1.1" />
    </Glyph>
  )
}

/** A tone, on the pad that answers for it. */
export function IconWave(): JSX.Element {
  return (
    <svg
      width="44"
      height="14"
      viewBox="0 0 44 14"
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path d="M2 7c2-6 4.7-6 6.7 0s4.6 6 6.6 0 4.7-6 6.7 0 4.7 6 6.7 0 4.6-6 6.6 0 4.7 6 6.7 0" />
    </svg>
  )
}

/** What a round asks, drawn: two tones at two heights, a click out of line,
 *  a tune with one note moved. */
export function IconTones(props: IconProps): JSX.Element {
  return (
    <Glyph size={props.size}>
      <path d="M3.5 14.5h7M13.5 9.5h7" />
    </Glyph>
  )
}

export function IconClicks(props: IconProps): JSX.Element {
  return (
    <Glyph size={props.size}>
      <path d="M2.6 7v10M6.4 7v10M10.2 7v10M15.4 7v10M17.8 7v10M21.6 7v10" />
    </Glyph>
  )
}

export function IconTune(props: IconProps): JSX.Element {
  return (
    <Glyph size={props.size}>
      <circle cx="4.6" cy="15.6" r="1.7" />
      <circle cx="10" cy="11.4" r="1.7" />
      <circle cx="15" cy="6.4" r="1.7" />
      <circle cx="19.6" cy="13.6" r="1.7" />
    </Glyph>
  )
}
