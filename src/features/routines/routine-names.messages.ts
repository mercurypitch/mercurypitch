// ============================================================
// The routines the website has ready, by name, the messages
// ============================================================
//
// TRANSLATOR NOTE. A daily routine is a few drills to sing one after another,
// some ten minutes of them. The website has nine ready and makes one more
// afresh each day, and these are their names: in a menu to choose from, over
// the routine's list, and in small capitals on the strip over a drill. Each
// says what the routine is for. Write it as the name of a workout: short, with
// no full stop. English capitalizes each word, your language need not.
//
// A routine that came by a link from another singer keeps the name it came
// with, unless it is one of these.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  name: select({
    // The one made for the day, out of what the singer needs most.
    'daily-session': "Today's Session",
    'vibrato-focus': 'Vibrato Focus',
    // Long, steady notes.
    'long-note-focus': 'Breath & Stability',
    // From one note into the next without a break.
    'slide-focus': 'Smooth Transitions',
    'all-around': 'All-Around Vocal Workout',
    'interval-focus': 'Interval Mastery',
    'scale-focus': 'Scale & Agility',
    'harmony-focus': 'Harmony & Intonation',
    // The voice's range of notes, and from soft to loud.
    'range-focus': 'Range & Dynamics',
    'full-warmup': 'Complete Warm-Up',
  }),
} as const

export type RoutineNamesMessages = typeof EN

/** A routine the website names, by its template's id. */
export type NamedRoutine = keyof RoutineNamesMessages['name']['cases']

/**
 * The longest text the tight slot holds, measured in the web build.
 *
 *   name   a line of the panel's menu, 153 px on every screen, Inter 500 at
 *          11.52 px (6.1 px a character). Elsewhere it wraps
 */
const BUDGETS = {
  name: 24,
} as const

export const ROUTINE_NAMES = /* @__PURE__ */ defineCopy(
  'i18n:routine-names',
  EN,
  {},
  { budgets: BUDGETS },
)
