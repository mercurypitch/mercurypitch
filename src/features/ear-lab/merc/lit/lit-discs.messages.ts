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

export const LIT_DISCS = /* @__PURE__ */ defineCopy('i18n:ear-lit-discs', EN)
