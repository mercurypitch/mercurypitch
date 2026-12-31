// ============================================================
// The lit tune's words: a tune played twice, for the Ear Quiz
// ============================================================
//
// TRANSLATOR NOTE. The Ear Quiz (/ear-quiz) plays a short tune, then the same
// tune with one note moved, and asks which note that was. It draws the two
// playings as two rows of beads of light, one under the other, a bead a note.
// Once the answer is out the rows come together on a scale, high notes at the
// top: every bead lands on its twin but the one that moved, whose old place
// keeps a dashed ring.
//
// `{n}` is the notes in the tune: three or more. `{note}` is a note's place
// in it, from 1.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // The drawing's name for a screen reader. Before the tune sounds, and
  // between its two playings:
  atRest: plural({ other: 'A tune of {n} notes in two rows, one a playing' }),
  // While note `{note}` sounds, the first time and the second:
  soundingFirst: plural({
    other: 'A tune of {n} notes, the first time, note {note} sounding',
  }),
  soundingSecond: plural({
    other: 'A tune of {n} notes, the second time, note {note} sounding',
  }),
  // With the answer out:
  movedUp: plural({ other: "The tune's {n} notes: note {note} moved up" }),
  movedDown: plural({ other: "The tune's {n} notes: note {note} moved down" }),

  // Over each row while the tune plays.
  playing: select({ first: 'First time', second: 'Second time' }),

  // By the bead that moved, once the answer is out. Lower case: a mark on the
  // drawing, not a sentence.
  moved: select({ up: 'moved up', down: 'moved down' }),
} as const

export type LitTuneMessages = typeof EN

export const LIT_TUNE = /* @__PURE__ */ defineCopy('i18n:ear-lit-tune', EN, {
  es: () => import('./lit-tune.messages.es'),
  de: () => import('./lit-tune.messages.de'),
  fr: () => import('./lit-tune.messages.fr'),
  it: () => import('./lit-tune.messages.it'),
  hr: () => import('./lit-tune.messages.hr'),
})
