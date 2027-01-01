// ============================================================
// The rooms of Merc's nine exercises by name, the messages
// ============================================================
//
// TRANSLATOR NOTE. Nine exercises are rooms of their own, each a place with
// Merc in it, the mascot, who shows how. A name is what one does there, never
// a sentence or a command, and it is also the title in the room's bar:
//
//   Long note    hold one note, and a lantern fills with light
//   Echo         hear a phrase, and sing it back
//   Warm-up      the path through the first rooms, a few minutes long
//   Lip roll     let the lips buzz on a note
//   Ng slides    glide on the sound at the end of "sing"
//   Home note    find the home note of a scale
//   First note   hear a note once, and sing it
//   Leap         from one note to another across a gap
//   Harmony      sing against Merc's voice, which holds another note
//
// The phone app names the same rooms in screen-titles.messages.ts, and says
// its own names there (exercise-names.ts). A room has one name on both, in
// every language: premium-exercise-wiring.test.ts, in the app, fails when one
// of the two changes alone.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  'long-note-lantern': 'Long note',
  'echo-stars': 'Echo',
  'warm-up-path': 'Warm-up',
  'lip-roll-bay': 'Lip roll',
  'ng-slides-bridge': 'Ng slides',
  'home-note-lighthouse': 'Home note',
  'first-note-stage': 'First note',
  'leap-cliffs': 'Leap',
  'harmony-lake': 'Harmony',
} as const

export type ExerciseNamesMessages = typeof EN

/**
 * The tightest place is a room's bar on a phone, where the name stands on one
 * line beside the level pill and "?". The app's bar is the same one, and the
 * numbers are its own (screen-titles.messages.ts, which has each width).
 */
const ROOM_BAR = 13

const BUDGETS = {
  'long-note-lantern': ROOM_BAR,
  'echo-stars': ROOM_BAR,
  'warm-up-path': 20,
  'lip-roll-bay': 16,
  'ng-slides-bridge': ROOM_BAR,
  'home-note-lighthouse': ROOM_BAR,
  'first-note-stage': ROOM_BAR,
  'leap-cliffs': ROOM_BAR,
  'harmony-lake': 9,
} as const

export const EXERCISE_NAMES = /* @__PURE__ */ defineCopy(
  'i18n:exercise-names',
  EN,
  {
    es: () => import('./exercise-names.messages.es'),
    de: () => import('./exercise-names.messages.de'),
    fr: () => import('./exercise-names.messages.fr'),
    it: () => import('./exercise-names.messages.it'),
    hr: () => import('./exercise-names.messages.hr'),
  },
  { budgets: BUDGETS },
)
