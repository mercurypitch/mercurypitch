// ============================================================
// Run kinds, the messages: the four kinds of run, named once
// ============================================================
//
// TRANSLATOR NOTE. A run is one go at singing that the app scored and kept.
// There are four kinds, and every screen that names one reads its name
// here:
//
//   practice   singing over a melody the singer picked, in the Sing tab.
//              Scored for the singer alone
//   exercise   a drill from the exercise library
//   challenge  a set task, the same for everyone, so its runs are ranked
//   weekly     a go at Sing the Legend: one melody that everybody sings,
//              open for some weeks until the next one opens, so never name
//              a period ("weekly", "this week"). "Legend" is the room's
//              name and stays in English
//
// A kind has three names, by where it is read. `pill` stands beside a count
// of runs or over the kind's explanation. `run` says what one run was.
// `group` names all the runs of a kind together. Your language may say the
// same word in two of them; write each for its own place.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // The kind beside its count ("Practice 12"), and as the heading over what
  // the kind is, in the guide What counts where.
  pill: select({
    practice: 'Practice',
    exercise: 'Exercise',
    challenge: 'Challenge',
    weekly: 'Legend',
  }),

  // What one run was: a tag beside its name, a row of a week's list, or the
  // first word of its line to a screen reader. Several stand in a list with
  // commas between them.
  run: select({
    practice: 'Practice',
    exercise: 'Exercise',
    challenge: 'Challenge',
    weekly: 'Legend Attempt',
  }),

  // The runs of a kind together: a filter over the history, a practice
  // path's name, the figure of the tile "Practice kind", and the start of a
  // line before " · " and a date or a few words.
  group: select({
    practice: 'Singing',
    exercise: 'Exercises',
    challenge: 'Challenges',
    weekly: 'Legend Attempt',
  }),

  // What each kind is, in a line or two under its name.
  blurb: select({
    practice:
      'Free singing over a melody you picked yourself. Scored for you, never ranked against anyone: the difficulty was your choice.',
    exercise:
      'A drill from the exercise library. Fixed material, so your own runs are comparable with each other over time.',
    challenge:
      'A set task with a fixed target. Everyone sings the same thing, so these are ranked.',
    // The board is the ranking of one Legend. The next one opens with an
    // empty board.
    weekly:
      'Sing the Legend, one melody that everyone shares. Ranked, and the board starts over with each new Legend.',
  }),
} as const

export type RunKindMessages = typeof EN

/**
 * The longest name each tight slot holds at 390 px, measured on the phone's
 * Progress page in a store-contents build: the slot's width over the wider
 * of an English and a Spanish sample's average advance in its font. `pill`
 * stands across from "Not ranked" in the guide What counts where, Inter 700
 * at 16 px (8.20): the row has 238 px for the two, split between this budget
 * and the label's (what-counts.messages.ts), and "Challenge" takes all of
 * this one. `run` is a row of a week's sheet, 283.5 px of Inter 600 at 15 px
 * (7.53). `group` is the figure of the tile "Practice kind", two lines of
 * 125 px of Inter 700 at 17 px (8.61), as "Legend Attempt" takes in English;
 * its other places have more room, wrap or scroll.
 */
const BUDGETS = { pill: 9, run: 37, group: 23 } as const

export const RUN_KIND_WORDS = /* @__PURE__ */ defineCopy(
  'i18n:run-kinds',
  EN,
  {
    es: () => import('./run-kinds.messages.es'),
    de: () => import('./run-kinds.messages.de'),
    fr: () => import('./run-kinds.messages.fr'),
    it: () => import('./run-kinds.messages.it'),
    hr: () => import('./run-kinds.messages.hr'),
  },
  { budgets: BUDGETS },
)
