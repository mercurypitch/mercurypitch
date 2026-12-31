// ============================================================
// The rods' words: The Grid's instrument in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. The Grid sounds six clicks in even time but for one of the
// last four, which comes a little early or late, and asks which. In Merc's
// room its instrument is six glass rods side by side on a rail (the lattice),
// a rod for each click, numbered 1 to 6. At the verdict the rod of the click
// that was off slides out of line, to the left for early and to the right for
// late.
//
// `{offset}` is how far off that click was, with its unit, written by code:
// "34 ms".

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── Drawn ──
  // Under a bracket that joins the last four rods, all the time.
  oneIsOff: 'the last four: one is off',
  // Over the rod that slid out, at the verdict: how far, and which way.
  howFar: select({ early: '{offset} early', late: '{offset} late' }),

  // ── The instrument's name, to a screen reader ──
  // Until the verdict:
  atRest: 'Six rods on a lattice; one of the last four is off the grid',
  // And at it: which click was off, how far and which way.
  told: select({
    'third-early': 'Six rods on a lattice: the third click was {offset} early',
    'third-late': 'Six rods on a lattice: the third click was {offset} late',
    'fourth-early':
      'Six rods on a lattice: the fourth click was {offset} early',
    'fourth-late': 'Six rods on a lattice: the fourth click was {offset} late',
    'fifth-early': 'Six rods on a lattice: the fifth click was {offset} early',
    'fifth-late': 'Six rods on a lattice: the fifth click was {offset} late',
    'sixth-early': 'Six rods on a lattice: the sixth click was {offset} early',
    'sixth-late': 'Six rods on a lattice: the sixth click was {offset} late',
  }),
} as const

export type LitRodsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, where the drawing stands
 * at its own size, measured in a store-contents build: the slot's width over
 * the wider of an English and a Spanish sample's average character, in the
 * slot's font. Nothing in a drawing wraps or moves aside.
 *
 *   oneIsOff      under its bracket: 215 px of Inter 500 at 12 px (5.98 px a
 *                 character)
 *   howFar        over the rod that slid out, centered between the rod and
 *                 where it stood, and over a late sixth rod drawn back from
 *                 the screen's edge: 118 px of Inter 600 at 13 px (6.53), 18
 *                 drawn, over an early sixth rod, and more over the others
 *
 * `{offset}` is 5 characters as drawn ("80 ms"), 6 from 100 ms up, and counts
 * 8 as written: howFar gets back the difference.
 */
const BUDGETS = {
  oneIsOff: 35,
  howFar: 20,
} as const

export const LIT_RODS = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-rods',
  EN,
  {
    es: () => import('./lit-rods.messages.es'),
    de: () => import('./lit-rods.messages.de'),
    fr: () => import('./lit-rods.messages.fr'),
    it: () => import('./lit-rods.messages.it'),
    hr: () => import('./lit-rods.messages.hr'),
  },
  { budgets: BUDGETS },
)
