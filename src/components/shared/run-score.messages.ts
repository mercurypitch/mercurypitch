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
  // Its first line, in small capitals. The Guitar room's 3D view has a card
  // of its own with the same first line, and words of its own under it
  // (guitar-3d.messages.ts).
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
  facts: plural({
    one: '{n} note · Max Combo: {combo}x',
    other: '{n} notes · Max Combo: {combo}x',
  }),
} as const

export type RunScoreMessages = typeof EN

/**
 * The longest text each line of the box takes at 390 px, measured in a
 * store-contents build at 390 by 844. The box grows with its longest line
 * over the keys of the piano. At two thirds of the screen a line has 230 px
 * there and 226 px in the Guitar room, whose box has more padding: the 226,
 * over the wider of an English and a Spanish sample's average advance in its
 * font.
 *
 *   complete   Inter 700 at 9 px in capitals, 0.72 px between letters (6.23
 *              px a character)
 *   grade      Inter 600 at 13 px (6.53)
 *   facts      Inter 400 at 11 px (5.43), 41 drawn. `{n}` and `{combo}` are
 *              four digits at most, two fewer than they count as written
 */
const BUDGETS = {
  complete: 36,
  grade: 34,
  facts: 43,
} as const

export const RUN_SCORE = /* @__PURE__ */ defineCopy(
  'i18n:run-score',
  EN,
  {
    es: () => import('./run-score.messages.es'),
    de: () => import('./run-score.messages.de'),
    fr: () => import('./run-score.messages.fr'),
    it: () => import('./run-score.messages.it'),
    hr: () => import('./run-score.messages.hr'),
  },
  { budgets: BUDGETS },
)
