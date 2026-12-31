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
  // which tone was higher, the first or the second.
  firstHigher: plural({
    one: 'An upright scale under a loupe: two hairlines {gap} apart, magnified {n} time, the first tone higher',
    other:
      'An upright scale under a loupe: two hairlines {gap} apart, magnified {n} times, the first tone higher',
  }),
  secondHigher: plural({
    one: 'An upright scale under a loupe: two hairlines {gap} apart, magnified {n} time, the second tone higher',
    other:
      'An upright scale under a loupe: two hairlines {gap} apart, magnified {n} times, the second tone higher',
  }),
} as const

export type RoomLoupeMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, where the drawing stands
 * at its own size, measured in a store-contents build: the slot's width over
 * the wider of an English and a Spanish sample's average character, in the
 * slot's font. Nothing in a drawing wraps or moves aside.
 *
 *   higher        in the glass, under the higher line: 142 px of Inter 600 at
 *                 14 px (7.03 px a character) where the gap is at its widest
 *                 and the line stands near the glass's top. One more and it
 *                 is drawn over the rim there. French's "Le premier, plus
 *                 aigu", of 21, is 140.2 px
 */
const BUDGETS = {
  higher: 21,
} as const

export const ROOM_LOUPE = /* @__PURE__ */ defineCopy(
  'i18n:ear-room-loupe',
  EN,
  {
    es: () => import('./room-loupe.messages.es'),
    de: () => import('./room-loupe.messages.de'),
    fr: () => import('./room-loupe.messages.fr'),
    it: () => import('./room-loupe.messages.it'),
    hr: () => import('./room-loupe.messages.hr'),
  },
  { budgets: BUDGETS },
)
