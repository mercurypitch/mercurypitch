// ============================================================
// A finished run's score, the messages: Piano and Guitar
// ============================================================
//
// TRANSLATOR NOTE. When a song ends, the Piano and Guitar rooms show in a
// corner how it went, top to bottom: that it is over, the share of the score
// the player earned ("92%"), a grade for it, and a line of facts.
//
//   a run        one time through a song, played and scored
//   the grade    a short word of praise, always with the share over it.
//                "Pitch Perfect!" is a play on words: every note in tune
//   a combo      notes hit one after another without a miss. "Max Combo:
//                12x" is the longest of the run, twelve of them
//
// The readout is a small box that is as wide as its longest line.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // The box's name, for a screen reader.
  name: 'Run score',
  // Its first line, in small capitals.
  complete: 'Complete',
  // The grade, by the share of the score: from 90 in 100, from 80, from 65,
  // from 50, and under it.
  grade: select({
    perfect: 'Pitch Perfect!',
    excellent: 'Excellent!',
    good: 'Good!',
    okay: 'Okay!',
    practice: 'Keep Practicing!',
  }),
  // `{n}` counts the notes the song asked for, and `{combo}` is a number.
  facts: plural({ other: '{n} notes · Max Combo: {combo}x' }),
} as const

export type RunScoreMessages = typeof EN

export const RUN_SCORE = /* @__PURE__ */ defineCopy('i18n:run-score', EN)
