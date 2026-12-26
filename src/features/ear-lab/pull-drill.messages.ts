// ============================================================
// The Pull's words: two degrees of a key sound, and which leans harder?
// ============================================================
//
// TRANSLATOR NOTE. The Pull is an Ear Lab drill. A cadence plants a key, two
// notes of it sound one after the other, and the singer says which one leans
// harder, that is, wants to move on to the note beside it. The answers are
// "the first" and "the second": the first note and the second note.
//
// `{leaning}` is what that note does, whole, from
// src/lib/ear/tendency.messages.ts: "Ti leaning to Do′" (or "7 leaning to 8"
// in a language that calls the notes themselves Do, Re, Mi).

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Function), and what about
  // it: which way a degree wants to go.
  measures: '{faculty} · tendency',
  // The numbers are degrees of the scale. The leading tone is the seventh, a
  // semitone under the tonic, and "home" is the tonic.
  description:
    'A cadence plants the key, then two degrees sound, one after the other. Which one wants to move? The leading tone leans hardest, up to home; 4 leans down to 3; 6 and 2 lean more gently; 1, 3 and 5 rest. A miss plays the leaning note again and lets it resolve, so you hear the pull.',

  // ── Before a run ──
  // What it asks, said by Merc beside the pad that begins it.
  prompt: 'Two degrees over the key. Which one leans harder?',

  // ── The answer is due ──
  // Said over the stage; also the two pads' name to a screen reader.
  question: 'Which note leans harder: the first, or the second?',

  // ── The two answers ──
  // Standing alone, for "the first note" and "the second note": on the two
  // pads, and where the plate names a mistake.
  alone: select({ first: 'The first', second: 'The second' }),
  // The same inside a sentence: after "That was" or "answered"
  // (identification-drill.messages.ts), and in Merc's line over the plate,
  // "The second slipped to the first twice." (merc/merc-lines.messages.ts).
  inLine: select({ first: 'the first', second: 'the second' }),
  // The one that leans harder, with where it leans: standing alone, after
  // "Yes." and on a round's mark ("The first, Ti leaning to Do′"), and inside
  // a sentence ("That was the first, Ti leaning to Do′. Listen again.").
  aloneLeaning: select({
    first: 'The first, {leaning}',
    second: 'The second, {leaning}',
  }),
  inLineLeaning: select({
    first: 'the first, {leaning}',
    second: 'the second, {leaning}',
  }),
} as const

export type PullDrillMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   alone         one line of a pad, two of them side by side: 136.1 px of
 *                 Inter 600 at 23 px (11.32 px a character)
 *
 * The rest are Merc's bubble, the "?" sheet and the plate's lines, which
 * wrap.
 */
const BUDGETS = {
  alone: 12,
} as const

export const PULL_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-pull-drill',
  EN,
  {
    es: () => import('./pull-drill.messages.es'),
    de: () => import('./pull-drill.messages.de'),
    fr: () => import('./pull-drill.messages.fr'),
  },
  { budgets: BUDGETS },
)
