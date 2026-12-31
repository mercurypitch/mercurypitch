// ============================================================
// The glass orb's words: Home's and Gravity's instrument in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. Home and Gravity (and Home in the Wild) plant a key with a
// cadence of four chords, sound one note, and ask for its degree. In Merc's
// room their instrument is a glass orb the note rings out of, over a column
// with the degrees of the scale. Nearly all of these words are the
// instrument's name, which a screen reader says as the question goes; the
// last one is drawn.
//
// `{degree}` is the degree the note was, as the verdict says it: "Fa (4)",
// or its number alone, "4", in a language that calls the notes themselves
// Do, Re, Mi.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Before a question, and while the answer is due:
  atRest: 'A glass orb over the scale',
  // While the cadence plays: which of its four chords has sounded last.
  cadence: "A glass orb, the cadence's chord {chord} of 4",
  // While the note sounds:
  ringing: 'A glass orb, the note ringing',
  // At the verdict:
  told: 'A glass orb over the scale: {degree}',

  // Under the foot of the column, whose lowest degree is the tonic: the
  // key's home note. Lower case: a caption, not a title.
  home: 'home',
} as const

export type LitProbeMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   home          centered under the foot of the column, 36 px from the
 *                 screen's edge, and never on two lines: 40 px between that
 *                 edge's 16 px margin and as far the other way, in Inter 500
 *                 at 11 px (5.48 px a character)
 */
const BUDGETS = {
  home: 7,
} as const

export const LIT_PROBE = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-probe',
  EN,
  {
    es: () => import('./lit-probe.messages.es'),
    de: () => import('./lit-probe.messages.de'),
    fr: () => import('./lit-probe.messages.fr'),
    it: () => import('./lit-probe.messages.it'),
    hr: () => import('./lit-probe.messages.hr'),
  },
  { budgets: BUDGETS },
)
