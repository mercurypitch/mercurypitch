// ============================================================
// Cadence's words: a chord progression sounds, and which one was it?
// ============================================================
//
// TRANSLATOR NOTE. Cadence is a drill of the Ear Lab. A guitar strums a chord
// progression, three or four chords of a key, a new key each time, and the
// singer says which one it was, on one of four pads. The answers are the
// progressions in Roman numerals ("I-V-vi-IV"), which every language writes
// the same way.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Function), and what of it.
  measures: '{faculty} · progression',
  // Roved: the key moves from one question to the next. The pads are the menu,
  // and what "gives it away" would be the same four every time.
  description:
    'A progression strummed in a roved key: one of eight, each three or four chords long. Name it in numerals from four pads; the other three are drawn fresh every round, so the menu never gives it away. A miss strums it again, slower. Hearing the progression, not the chords, is the point: I-V-vi-IV is a shape before it is four names.',

  // ── Before a run ──
  // What it asks, said by Merc beside the pad that begins it.
  prompt: 'A progression on the guitar. Which one was it?',

  // ── The answer is due ──
  // Said over the stage; also the four pads' name to a screen reader.
  question: 'Which progression was that?',
} as const

export type CadenceDrillMessages = typeof EN

export const CADENCE_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-cadence-drill',
  EN,
  {
    es: () => import('./cadence-drill.messages.es'),
    de: () => import('./cadence-drill.messages.de'),
    fr: () => import('./cadence-drill.messages.fr'),
    it: () => import('./cadence-drill.messages.it'),
    hr: () => import('./cadence-drill.messages.hr'),
  },
)
