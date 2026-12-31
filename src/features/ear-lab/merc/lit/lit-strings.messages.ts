// ============================================================
// The two strings' words: Beat Hunt's instrument in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. Beat Hunt plays two pairs of tones and asks which pair was
// beating, the slow swell and fade of two tones almost in tune. In Merc's room
// its instrument is two strings of light, each on a panel of its own, the
// first pair over the second. A string swings while its pair sounds, and at
// the verdict the beating one swells and fades as its pair did.
//
// `{rate}` is how fast it was beating, whole, from
// src/features/ear-lab/beat-rate.messages.ts: "5.6 beats a second", "a beat
// every 1.4 s".

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── Drawn on the two panels ──
  // At the top left of each, all the time: which pair it is.
  pair: select({ first: 'Pair 1', second: 'Pair 2' }),
  // At the bottom right of each, at the verdict: the one that was beating, and
  // the other.
  beating: 'Beating · {rate}',
  inTune: 'In tune',

  // ── The instrument's name, to a screen reader ──
  // Before the pairs, and while the answer is due:
  atRest: 'Two strings of light at rest',
  // As each of the two sounds:
  sounding: select({
    first: 'Two strings of light, the first pair sounding',
    second: 'Two strings of light, the second pair sounding',
  }),
  // At the verdict: which pair it was.
  told: select({
    first: 'Two strings of light: the first pair was beating, {rate}',
    second: 'Two strings of light: the second pair was beating, {rate}',
  }),
} as const

export type LitStringsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, where the drawing stands
 * at its own size, measured in a store-contents build: the slot's width over
 * the wider of an English and a Spanish sample's average character, in the
 * slot's font. Nothing in a drawing wraps or moves aside.
 *
 *   pair          from the string's left end to the lamp at the panel's
 *                 right: 312 px of Inter 600 at 13 px (6.53 px a character)
 *   beating       the string's whole length, 322 px of the same: 48 drawn, of
 *                 which the rate has 30 (beat-rate.messages.ts) and the words
 *                 around it 18
 *   inTune        the same 322 px, of Inter 500 at 12 px (5.98)
 *
 * `{rate}` counts 6 as written, so beating is 24.
 */
const BUDGETS = {
  pair: 46,
  beating: 24,
  inTune: 53,
} as const

export const LIT_STRINGS = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-strings',
  EN,
  {
    es: () => import('./lit-strings.messages.es'),
    de: () => import('./lit-strings.messages.de'),
    fr: () => import('./lit-strings.messages.fr'),
    it: () => import('./lit-strings.messages.it'),
    hr: () => import('./lit-strings.messages.hr'),
  },
  { budgets: BUDGETS },
)
