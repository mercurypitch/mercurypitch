// ============================================================
// The lit desk's words: Color's, Weight's and Critique's instrument in Merc's
// room
// ============================================================
//
// TRANSLATOR NOTE. In Merc's room the mixing desk is a row of strips of
// glass, each a channel of the desk with its level of light, and over them a
// line that stands for the desk's equalizer. Color has six strips, one for
// each band of the mix; Critique six, one for each fault; and Weight two, one
// for each of the two renders it plays, which are the same few seconds of a
// mix, one of them heavier. The strips move while the mix plays and say
// nothing of the answer until it is told; then its strip is edged, and what it
// was is written over it.
//
// What is written under and over the strips comes from the drills
// (src/features/ear-lab/desk-drills.messages.ts and src/lib/ear/desk.messages.ts).
//
// `{n}` is the strips, 2 or 6.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // Under the line at its left end, all the time: the sign on an equalizer.
  equalizer: 'EQ',

  // ── The instrument's name, to a screen reader ──
  // Before the mix, and while the answer is due:
  atRest: plural({ other: "The desk's {n} strips at rest" }),
  // While it plays, in Color and in Critique:
  playing: plural({ other: "The desk's {n} strips, the mix playing" }),
  // While each of the two renders plays, in Weight, which has two strips:
  renderPlaying: select({
    first: "The desk's 2 strips, the first playing",
    second: "The desk's 2 strips, the second playing",
  }),
  // Once the answer is told. `{answer}` is what the drill calls it, "250 Hz
  // (low-mid)", "The first (the shelf)" or "Mud: a build-up around 250 Hz",
  // and `{lift}`, in Color, how far the band was up, "+6.0 dB · low-mid".
  told: plural({ other: "The desk's {n} strips: {answer}" }),
  toldWithLift: plural({ other: "The desk's {n} strips: {answer}, {lift}" }),
} as const

export type LitDeskMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, where the drawing stands
 * at its own size, measured in a store-contents build: the slot's width over
 * the wider of an English and a Spanish sample's average character, in the
 * slot's font. Nothing in a drawing wraps or moves aside.
 *
 *   equalizer     from the line's left end to its right one: 354 px of Inter
 *                 500 at 11 px (5.48 px a character). It is a sign, so keep it
 *                 short
 */
const BUDGETS = {
  equalizer: 64,
} as const

export const LIT_DESK = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-desk',
  EN,
  {
    es: () => import('./lit-desk.messages.es'),
    de: () => import('./lit-desk.messages.de'),
    fr: () => import('./lit-desk.messages.fr'),
    it: () => import('./lit-desk.messages.it'),
    hr: () => import('./lit-desk.messages.hr'),
  },
  { budgets: BUDGETS },
)
