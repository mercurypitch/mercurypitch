// ============================================================
// The dial's words: Leap's instrument in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. Leap plays two notes and asks for the interval between
// them. In Merc's room its instrument is a dial: an arc with a mark for each
// of the twelve semitones of an octave, and a needle that hunts across it
// while the answer is due. At the verdict the needle sweeps to the interval,
// whose name is drawn over the arc (src/lib/ear/banks.messages.ts).

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── Drawn, in lower case ──
  // Under the two ends of the arc. The root is the lower of the two notes,
  // where every interval is measured from, and the octave is twelve semitones
  // over it.
  root: 'root',
  octave: 'octave',
  // Under the interval's name, at the verdict: how wide it is, 1 to 12.
  semitones: plural({ one: '{n} semitone', other: '{n} semitones' }),

  // ── The instrument's name, to a screen reader ──
  // Before the notes:
  atRest: 'An arc of twelve semitones at rest',
  // As each of the two sounds. `{note}` is 1 or 2.
  sounding: 'An arc of twelve semitones, note {note} sounding',
  // While the answer is due:
  hunting: 'An arc of twelve semitones, the needle hunting',
  // At the verdict: the interval by its name, "Perfect 5th", and how wide it
  // is.
  told: plural({
    one: 'An arc of twelve semitones: {name}, {n} semitone',
    other: 'An arc of twelve semitones: {name}, {n} semitones',
  }),
} as const

export type LitDialMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, where the drawing stands
 * at its own size, measured in a store-contents build: the slot's width over
 * the wider of an English and a Spanish sample's average character, in the
 * slot's font. Nothing in a drawing wraps or moves aside.
 *
 *   root, octave  centered under the arc's two ends, 45 px from the screen's
 *                 edges: 58 px of Inter 500 at 11 px (5.48 px a character)
 *                 between the screen's 16 px margins, 10 of them. An eleventh
 *                 reaches 2 to 4 px into the margin and is drawn whole there,
 *                 as "fundamental" is
 *   semitones     under the interval's name: 358 px of Inter 500 at 12 px
 *                 (5.98)
 */
const BUDGETS = {
  root: 11,
  octave: 11,
  semitones: 59,
} as const

export const LIT_DIAL = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-dial',
  EN,
  {
    es: () => import('./lit-dial.messages.es'),
    de: () => import('./lit-dial.messages.de'),
    fr: () => import('./lit-dial.messages.fr'),
    it: () => import('./lit-dial.messages.it'),
    hr: () => import('./lit-dial.messages.hr'),
  },
  { budgets: BUDGETS },
)
