// ============================================================
// The exercises' glyphs: the Sing screen's row and picker, and the Warm-up's path
// ============================================================
//
// Stroke and fill in currentColor, so the row and the cards colour them.
// One set for both, so an exercise wears the same icon wherever it stands.
// The door to the picker reuses `ListRows` from src/components/icons.tsx.

import type { Component } from 'solid-js'

/** A lantern: its handle, glass and foot, with a flame inside. */
export const LanternGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M8.8 7a3.2 3.8 0 0 1 6.4 0" />
    <path d="M7 7h10" />
    <path d="M7.6 7c-1.6 3.4-1.6 7.6 0 11h8.8c1.6-3.4 1.6-7.6 0-11" />
    <path d="M8.6 21h6.8" />
    <path d="M12 9.9c1.5 1.6 2.1 2.7 2.1 3.7a2.1 2.1 0 0 1-4.2 0c0-1 .6-2.1 2.1-3.7z" />
  </svg>
)

/** A note, and the same note again, fainter: the one that comes back. */
export const EchoGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <ellipse cx="5.3" cy="17" rx="2.5" ry="2" fill="currentColor" />
    <path d="M7.8 16.8V5.2c.5 2.2 3.1 2.7 3.1 5.2" />
    <g opacity="0.6">
      <ellipse cx="15.6" cy="17.3" rx="2.1" ry="1.7" fill="currentColor" />
      <path d="M17.7 17.1V7.4c.4 1.9 2.7 2.3 2.7 4.4" />
    </g>
  </svg>
)

/** A glide: one line up and down again, the voice a dot at its end. */
export const GlideGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M3.4 17.8c4.6 0 4.2-11.8 8.4-11.8 3.7 0 3.4 7.6 6 9.7" />
    <circle cx="19" cy="16.9" r="2.3" fill="currentColor" stroke="none" />
  </svg>
)

/** Waves: two lines of them, one over the other, as the bay's water runs. */
export const WaveGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M3 9.6c2.2 0 2.3-3.8 4.5-3.8s2.3 3.8 4.5 3.8 2.3-3.8 4.5-3.8 2.3 3.8 4.5 3.8" />
    <path d="M3 18.2c2.2 0 2.3-3.8 4.5-3.8s2.3 3.8 4.5 3.8 2.3-3.8 4.5-3.8 2.3 3.8 4.5 3.8" />
  </svg>
)

/** The Warm-up: a path winding up through three stops. */
export const WarmUpGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M12.6 19.4c-3.6 0-5.4-1.6-5.4-3.6s2.2-3 4.8-3.6 4.8-1.8 4.8-3.8-1.8-3.6-4.6-3.6" />
    <circle cx="13" cy="19.4" r="2.2" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12.2" r="1.9" fill="currentColor" stroke="none" />
    <circle cx="12.2" cy="4.8" r="1.9" fill="currentColor" stroke="none" />
  </svg>
)

/** Play, filled: the triangle on the row's accent disc. */
export const PlayGlyph: Component = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
  </svg>
)

/** A lighthouse: its roof and lit lantern over a tapering tower, two rays out. */
export const LighthouseGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M10.4 11h3.2l1.1 9.5H9.3z" />
    <rect x="9.9" y="6.6" width="4.2" height="4.4" rx="0.6" />
    <path d="M9.4 6.6 12 4l2.6 2.6" />
    <path d="M7.5 20.5h9" />
    <path d="M3 7.6l4.6 0.9M3 10.6l4.6-0.9M21 7.6l-4.6 0.9M21 10.6l-4.6-0.9" />
  </svg>
)

/** One note standing in a spotlight's pool on the stage. */
export const SpotlightGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <ellipse cx="9.6" cy="14.6" rx="2.6" ry="2.1" fill="currentColor" />
    <path d="M12.2 14.4V3.8c.5 2.3 3.8 2.8 3.8 6" />
    <path d="M7.8 17.3c-2.2.3-3.8 1.1-3.8 2.1 0 1.3 3.6 2.3 8 2.3s8-1 8-2.3c0-1-1.9-1.9-4.6-2.2" />
  </svg>
)

/** The singer's song: two notes under one beam. */
export const SongGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M9 17.6V5.8l10-2.2v11.8" />
    <circle cx="6.6" cy="17.6" r="2.4" fill="currentColor" />
    <circle cx="16.6" cy="15.4" r="2.4" fill="currentColor" />
  </svg>
)

/** Two ledges at two heights, and the leap's arc from the low one up. */
export const LeapGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M3 18.5h6M15 9.5h6" />
    <path d="M7 16.5C9 9 12.5 7 16.5 7.6" />
    <path d="M14.4 5.4 16.6 7.6 14.4 9.8" />
  </svg>
)

/** Harmony: two lines of lamps, a third apart, as the lake draws them. */
export const HarmonyGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M3 17h4l2-2h4l2-2h6" />
    <path d="M3 11h4l2-2h4l2-2h6" />
    <circle cx="5" cy="17" r="0.9" fill="currentColor" />
    <circle cx="11" cy="15" r="0.9" fill="currentColor" />
    <circle cx="5" cy="11" r="0.9" fill="currentColor" />
    <circle cx="11" cy="9" r="0.9" fill="currentColor" />
  </svg>
)

/** The running Legend: a calendar, as More's Together row draws it. */
export const LegendGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    <path d="M14.5 13.5h2.5v2.5h-2.5z" />
  </svg>
)
