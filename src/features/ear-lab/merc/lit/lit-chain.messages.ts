// ============================================================
// The lit chain's words: the phrase drills' ladder in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. Span, Echo and Bassline play a short phrase and ask for
// it back. In Merc's room their instrument is a ladder of rungs, one per
// note of the scale, and over it a chain of beads of light, one per note of
// the phrase. While the phrase sounds the beads light in turn on one level
// line, so the eye cannot read the tune from their heights; at the reveal
// each bead drops onto its rung, and a note answered wrong leaves a ring on
// the rung that was tapped. The rungs are named by solfège (by number, in a
// language that calls the notes themselves Do, Re, Mi) or by Roman numerals,
// which are not among these words.
//
// `{n}` is the beads in the chain, the notes of the phrase: two or more.
// `{note}` is a note's place in the phrase, from 1. `{missed}` is the notes
// answered wrong.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // The instrument's name for a screen reader, as the phrase goes. Before
  // it sounds, and between its notes:
  hidden: plural({
    other: 'A chain of {n} beads, their heights not yet shown',
  }),
  // While note `{note}` sounds:
  sounding: plural({ other: 'A chain of {n} beads, note {note} sounding' }),
  // At the reveal, every note answered right:
  allMatched: plural({
    other: 'A chain of {n} beads on the ladder, all matched',
  }),
  // At the reveal, `{missed}` of them answered wrong:
  someOff: plural({
    other: 'A chain of {n} beads on the ladder, {missed} off',
  }),

  // Bassline's ladder is the seven chords of the key, in Roman numerals,
  // and the tonic chord (I) is held under the line while the phrase plays:
  // this is written under the lowest rung. Keep the "I".
  heldUnder: 'I held under the line',

  // At the reveal, under the first note answered wrong. Lower case: a
  // caption on the ladder, not a sentence.
  firstSlip: 'first slip at note {note}',
} as const

export type LitChainMessages = typeof EN

/**
 * The longest text each caption holds at 390 px, measured in a
 * store-contents build: the room over the wider of an English and a
 * Spanish sample's average character, in the caption's font.
 *
 *   heldUnder     under the ladder, set at its right end (362 px): the
 *                 ladder's lines start at 70, so 292 px of Inter 500 at
 *                 11 px (5.48 px a character), 53
 *   firstSlip     centered under the bead that slipped, in Inter 500 at
 *                 12 px (5.98), and held to the screen's 16 px margin: under
 *                 the fifth of six beads, Echo's longest phrase, it has
 *                 twice the 73.2 px to that margin, 24 drawn, 29 as written
 *                 with `{note}` (1 drawn). Under the last bead there is less
 *                 than the English takes: a slip at the last note already
 *                 runs past the screen's edge.
 */
const BUDGETS = {
  heldUnder: 53,
  firstSlip: 29,
} as const

export const LIT_CHAIN = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-chain',
  EN,
  {
    es: () => import('./lit-chain.messages.es'),
    de: () => import('./lit-chain.messages.de'),
  },
  { budgets: BUDGETS },
)
