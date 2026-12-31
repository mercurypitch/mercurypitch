// ============================================================
// The staircases' words: what a plate draws of a run in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. A drill that looks for the smallest difference an ear still
// hears is a staircase: each question is a little harder after a right answer
// and a little easier after a miss, and where it changes direction is a turn.
// The plate such a run ends on draws the way it went as a line. A calibration
// runs three staircases shuffled together, its tracks A, B and C, and its
// plate draws the three.
//
// Neither drawing has a word in it. These are their names, which a screen
// reader says. The words around them on the plate, the turns' own among them,
// are in ../merc-lines.messages.ts.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // One run's: "The staircase: 14 answers, 4 turns, 1 miss". The three counts
  // come each with its noun, the turns' from ../merc-lines.messages.ts
  // (`turns`). A run that is drawn has two answers or more; the turns and the
  // misses can be 0. The answers' count is said of the run as it goes too, in
  // ../drill-room.messages.ts (`staircase`).
  oneRun: 'The staircase: {answers}, {turns}, {misses}',
  answers: plural({ other: '{n} answers' }),
  misses: plural({ one: '{n} miss', other: '{n} misses' }),

  // A calibration's: "The three tracks: A 9.4, B 10.2, C no reading". The list
  // is put together by code, each track by its letter with its own reading, or
  // with `trackNoReading` from ../merc-lines.messages.ts.
  threeTracks: 'The three tracks: {readings}',
} as const

export type LitStaircaseMessages = typeof EN

export const LIT_STAIRCASE = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-staircase',
  EN,
  {
    es: () => import('./lit-staircase.messages.es'),
    de: () => import('./lit-staircase.messages.de'),
    fr: () => import('./lit-staircase.messages.fr'),
    it: () => import('./lit-staircase.messages.it'),
    hr: () => import('./lit-staircase.messages.hr'),
  },
)
