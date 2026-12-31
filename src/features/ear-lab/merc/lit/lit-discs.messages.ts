// ============================================================
// The lit discs' words: Stack's instrument in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. Stack sounds one chord and asks what its quality is. In
// Merc's room its instrument is a stack of discs of light, one over another,
// beside a rule of twelve semitones. While the chord sounds four discs glow at
// even spacing, whatever the chord, so nothing in the drawing gives it away;
// once it is told, each of its tones settles at its height over the rule, named
// beside its disc.
//
// The chord's name is in src/lib/ear/banks.messages.ts ("Major") and the gaps
// between its tones are there too ("m3"). The other tones are figures, the same
// in every language: "♭3", "5".

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // Beside the lowest disc, once the chord is told: the root is the note a
  // chord is built on. Small letters.
  root: 'root',
  // Under the rule, all the time: what it counts, from 0 to 12.
  semitones: 'semitones',

  // ── The instrument's name, to a screen reader ──
  // Before the chord, and while the answer is due:
  atRest: 'A stack of discs at rest',
  sounding: 'A stack of discs, the chord sounding',
  // Once it is told: `{n}` is its tones, 3 or 4, and `{chord}` its name.
  told: plural({ other: 'A stack of {n} discs: {chord}' }),
} as const

export type LitDiscsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, where the drawing stands
 * at its own size, measured in a store-contents build: the slot's width over
 * the wider of an English and a Spanish sample's average character, in the
 * slot's font. Nothing in a drawing wraps or moves aside.
 *
 *   root          from beside the lowest disc to the screen's 16 px margin:
 *                 62 px of Inter 600 at 13 px (6.53 px a character). Another
 *                 16 px on, the screen ends: "fundamental" loses its last
 *                 letter's edge there
 *   semitones     centered under the rule, 58 px from the screen's edge: 84 px
 *                 of Inter 500 at 11 px (5.48) between its margin and the discs
 */
const BUDGETS = {
  root: 9,
  semitones: 14,
} as const

export const LIT_DISCS = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-discs',
  EN,
  {
    es: () => import('./lit-discs.messages.es'),
    de: () => import('./lit-discs.messages.de'),
    fr: () => import('./lit-discs.messages.fr'),
    it: () => import('./lit-discs.messages.it'),
    hr: () => import('./lit-discs.messages.hr'),
  },
  { budgets: BUDGETS },
)
