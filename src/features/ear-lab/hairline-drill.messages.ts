// ============================================================
// Hairline's words: two tones a hair apart, and which one was higher?
// ============================================================
//
// TRANSLATOR NOTE. Hairline is a drill of the Ear Lab about pitch. Two tones
// sound, one after the other, and the singer says which was higher, the first
// tone or the second. The gap between them shrinks as the answers come right,
// and where it settles is the reading, in cents, hundredths of a semitone.
//
// `{gap}` is how far apart the two were, with its sign, written by code:
// "12.5¢".

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Resolution), and what it is
  // measured in.
  measures: '{faculty} · cents',
  // "No ceiling to park at": the number can always fall a little further, so
  // there is no best score to stop at.
  description:
    'Two tones; pick the higher one. The gap keeps shrinking toward the finest difference your ear still resolves. That number, in cents, is your reading. It falls as you improve, and there is no ceiling to park at.',

  // ── Before the first question ──
  // What it asks, said by Merc.
  prompt: 'Two tones. Which one was higher?',

  // ── The answer is due ──
  // Said over the stage.
  question: 'Which tone was higher, the first or the second?',
  // The two pads' name to a screen reader, and the pads: the first tone and
  // the second.
  padsName: 'Which tone was higher?',
  pad: select({ first: 'The first', second: 'The second' }),

  // ── The staircase's level ──
  // What moves, as a heading names a quantity (`{caption}` in
  // threshold-drill.messages.ts): "Gap 12.5¢".
  caption: 'Gap',

  // ── The verdict, said over the stage ──
  // Which tone was higher, after a right answer:
  right: select({
    first: 'Right. The first was higher by {gap}.',
    second: 'Right. The second was higher by {gap}.',
  }),
  // And after a miss:
  wrong: select({
    first: 'The first was higher by {gap}.',
    second: 'The second was higher by {gap}.',
  }),
  // Said right after `wrong` when the next two are made easier to tell apart.
  // At its widest the gap stays, and this is left out.
  widens: 'The gap widens.',
} as const

export type HairlineDrillMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   pad           one line of a pad, two of them side by side: 136.1 px of
 *                 Inter 600 at 23 px (11.32 px a character)
 *   caption       in the run's pill, before the level: 16 beside a level of 8
 *                 (`runLevel` in threshold-drill.messages.ts)
 */
const BUDGETS = {
  pad: 12,
  caption: 16,
} as const

export const HAIRLINE_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-hairline-drill',
  EN,
  {
    es: () => import('./hairline-drill.messages.es'),
    de: () => import('./hairline-drill.messages.de'),
    fr: () => import('./hairline-drill.messages.fr'),
    it: () => import('./hairline-drill.messages.it'),
    hr: () => import('./hairline-drill.messages.hr'),
  },
  { budgets: BUDGETS },
)
