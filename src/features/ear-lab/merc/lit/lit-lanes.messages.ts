// ============================================================
// The drum lanes' words: Subdivide's instrument in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. Subdivide plays two bars on a drum kit and asks for the
// meter. In Merc's room its instrument is three lanes of glass, one under the
// other: the hi-hat, the snare drum and the kick drum. While the bars play
// each hit passes along its lane, and at the verdict the two bars stand there
// whole, with the meter's name ("7/8") over them and, under that, how its
// beats fall.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Drawn ──
  // At each lane's left end, all the time: which drum it is, by the short
  // word a drummer has for it, in lower case.
  lane: select({ hat: 'hat', snare: 'snare', kick: 'kick' }),
  // Under the meter's name, at the verdict. A meter in eighths by the groups
  // its beats fall in, written by code: "two bars of 2 + 2 + 3". One in
  // quarters by its beats, three, four or five of them.
  barsOfGroups: 'two bars of {groups}',
  barsOfBeats: plural({ other: 'two bars of {n} beats' }),

  // ── The instrument's name, to a screen reader ──
  // Before the bars, and while the answer is due:
  atRest: 'The kit on three lanes, hats, snare and kick',
  // While they play:
  playing: 'The kit on three lanes, playing',
  // At the verdict: the meter, and one of the two lines drawn under it.
  told: 'The kit on three lanes: {metre}, {bars}',
} as const

export type LitLanesMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, where the drawing stands
 * at its own size, measured in a store-contents build: the slot's width over
 * the wider of an English and a Spanish sample's average character, in the
 * slot's font. Nothing in a drawing wraps or moves aside.
 *
 *   lane          at the lane's left, before the bar's first line and the
 *                 kick's first hit on it: 43 px, 38 of them with air, of
 *                 Inter 500 at 11 px (5.48 px a character). Six wide letters
 *                 are longer than that, so look at the word drawn at a
 *                 verdict
 *
 * The line under the meter's name has the glass's whole width, 326 px of Inter
 * 500 at 12 px: 54 drawn.
 */
const BUDGETS = {
  lane: 6,
} as const

export const LIT_LANES = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-lanes',
  EN,
  {
    es: () => import('./lit-lanes.messages.es'),
    de: () => import('./lit-lanes.messages.de'),
    fr: () => import('./lit-lanes.messages.fr'),
    it: () => import('./lit-lanes.messages.it'),
    hr: () => import('./lit-lanes.messages.hr'),
  },
  { budgets: BUDGETS },
)
