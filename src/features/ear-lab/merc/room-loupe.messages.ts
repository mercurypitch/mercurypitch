// ============================================================
// The loupe's words: Hairline's instrument in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. Hairline plays two tones a hair apart and asks which one
// was higher. In Merc's room its instrument is a scale of cents that stands on
// its end, higher for higher, with a thin line across it for each tone, and a
// round magnifying glass beside it that shows the two lines larger. Until the
// verdict nothing says which line is which tone. Then the higher one is lit
// and named.
//
// `{gap}` is how far apart the two tones are, with its sign, written by code:
// "12.5¢".

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // Drawn in the glass at the verdict, under the higher line: which of the two
  // tones it is.
  higher: select({
    first: 'The first, higher',
    second: 'The second, higher',
  }),

  // ── The instrument's name, to a screen reader ──
  // While the tones sound and the answer is due:
  apart: 'An upright scale under a loupe: two hairlines {gap} apart',
  // At the verdict: how many times the glass magnifies the gap, 1 to 12, and
  // which tone was higher, the first or the second. English says "1 times" at
  // a wide gap today. A language that has a form for one gives it.
  firstHigher: plural({
    other:
      'An upright scale under a loupe: two hairlines {gap} apart, magnified {n} times, the first tone higher',
  }),
  secondHigher: plural({
    other:
      'An upright scale under a loupe: two hairlines {gap} apart, magnified {n} times, the second tone higher',
  }),
} as const

export type RoomLoupeMessages = typeof EN

export const ROOM_LOUPE = /* @__PURE__ */ defineCopy('i18n:ear-room-loupe', EN)
