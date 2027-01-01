// ============================================================
// The pitch tracker over a run, the messages
// ============================================================
//
// TRANSLATOR NOTE. As a singer sings a drill of the website's Exercises page,
// a drawing over it follows the voice: a line that goes up and down with the
// pitch. The singer can hide the drawing, which stays hidden from then on,
// and bring it back.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The name of a small button in the drawing's corner, also where the pointer
  // rests on it.
  hide: 'Hide pitch tracker',
  // The button that stands in the drawing's place.
  show: 'Show Tracker',
} as const

export type ExercisePitchTrackerMessages = typeof EN

export const EXERCISE_PITCH_TRACKER = /* @__PURE__ */ defineCopy(
  'i18n:exercise-pitch-tracker',
  EN,
  {},
)
