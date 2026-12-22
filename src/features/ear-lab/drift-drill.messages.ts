// ============================================================
// Drift's words: a train of clicks, and what did its tempo do?
// ============================================================
//
// TRANSLATOR NOTE. Drift is an Ear Lab drill about tempo. A train of eleven
// clicks holds its tempo for five of them, and then gains a little, loses a
// little, or holds; the singer says which. How much it gains or loses, the
// drift, shrinks as the answers come right, and where it settles is the
// reading, in percent of the tempo.
//
// `{percent}` is how much, with its sign, written by code: "10%", "2.4%".

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Time), and what of it.
  measures: '{faculty} · tempo',
  // The last sentence is why one of the three answers is "steady": a singer
  // who always guesses faster or slower is wrong a third of the time at least.
  description:
    'Eleven clicks. The first five hold their tempo; the rest gain a little, lose a little, or hold. Say which. The drift shrinks toward the smallest change of tempo you still catch. That number, in percent, is your reading. A third of the trains hold steady, so guessing a direction will not carry you.',

  // ── Before the first question ──
  // What it asks, said by Merc.
  prompt: 'A click train. Did the tempo hold, gain, or lose?',

  // ── The answer is due ──
  // Said over the stage.
  question: 'Did the tempo hold steady, gain, or lose?',
  // The three pads' name to a screen reader, and the pads: what the tempo
  // did.
  padsName: 'Did the tempo hold, gain, or lose?',
  pad: select({ steady: 'Steady', faster: 'Faster', slower: 'Slower' }),

  // ── The staircase's level ──
  // What moves, as a heading names a quantity (`{caption}` in
  // threshold-drill.messages.ts): "Drift 10%". The drill has its name from it.
  caption: 'Drift',

  // ── The verdict, said over the stage ──
  // What the tempo did, after a right answer:
  right: select({
    steady: 'Right. It held steady.',
    faster: 'Right. It gained {percent}.',
    slower: 'Right. It lost {percent}.',
  }),
  // And after a miss, when the next one is made easier to hear:
  wrong: select({
    steady: 'It held steady. The drift widens.',
    faster: 'It gained {percent}. The drift widens.',
    slower: 'It lost {percent}. The drift widens.',
  }),
} as const

export type DriftDrillMessages = typeof EN

export const DRIFT_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-drift-drill',
  EN,
)
