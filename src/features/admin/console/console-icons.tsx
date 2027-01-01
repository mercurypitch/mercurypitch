// ============================================================
// Console icons — the glyphs only the Content Studio's side draws
// ============================================================
//
// Kept here and not in components/icons.tsx, whose chunk every page loads.
// Same hand: a 24 px grid, a 2 px stroke, round caps and joins.

import type { Component, JSX } from 'solid-js'

const line = (children: () => JSX.Element): Component => {
  const Icon: Component = () => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      width="24"
      height="24"
      aria-hidden="true"
    >
      {children()}
    </svg>
  )
  return Icon
}

/** A summit with a flag on it: The Ascent. */
export const Mountain = line(() => (
  <>
    <path d="m2 20 7-12 4 6.5 2-3L22 20Z" />
    <path d="M9 8V3l4 1.7L9 6.4" />
  </>
))

/** A question in a speech bubble: the party games' quizzes and debates. */
export const QuestionBubble = line(() => (
  <>
    <path d="M21 11.5a8 8 0 0 1-8 8H4l2-3.2A8 8 0 1 1 21 11.5Z" />
    <path d="M10.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.7.4-1.2.8-1.2 1.6M13 15.9v.1" />
  </>
))

export const ChevronsLeft = line(() => (
  <path d="m11 17-5-5 5-5M18 17l-5-5 5-5" />
))

export const PanelLeft = line(() => (
  <>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M9 4v16" />
  </>
))

export const PanelLeftClose = line(() => (
  <>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M9 4v16M17 9l-3 3 3 3" />
  </>
))

export const Pin = line(() => (
  <path d="M12 17v5M8 3h8M9 3v6l-3 4v2h12v-2l-3-4V3" />
))
