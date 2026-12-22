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

export const LIT_STRINGS = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-strings',
  EN,
)
