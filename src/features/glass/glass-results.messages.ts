// ============================================================
// Break glass with your voice, the messages of the results
// ============================================================
//
// TRANSLATOR NOTE. What stands over the glass when a session is over. The
// words of the game are explained in glass-room.messages.ts, and the picture
// ("the card") in glass-card.messages.ts.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // Over the title, in capitals (the stylesheet's).
  outcome: select({
    broke: 'the glass gave way',
    held: 'the glass held, this time',
  }),
  // The title: the glass broke on the first rep, on rep {rep}, or not at all.
  firstTry: 'Shattered, first try',
  onRep: 'Shattered on rep {rep}',
  waiting: '{note} is still waiting for you',

  // ── The numbers of the last rep ──
  // Their names, in small capitals (the stylesheet's), over figures: the note,
  // how many reps, how far off the note on average, the longest time on it,
  // and how whole the glass is.
  target: 'Target',
  reps: 'Reps',
  precision: 'Precision',
  bestLock: 'Best lock',
  integrity: 'Glass integrity',

  // Tighter means closer to the note. {percent} has its sign: "40%".
  tighter: '{percent} tighter than rep 1. The reps did their job.',
  // The glass held. The damage is its cracks.
  newGlass: 'The damage is real, but a new session starts a fresh glass.',

  // ── Buttons ──
  share: 'Share the shatter card',
  copy: 'Copy card',
  copyHint: 'Copy the card image to the clipboard',
  // Whether the card is a tall one, for a story on Instagram, say. The button
  // says which it is now.
  story: select({ on: 'Story format on', off: 'Story format off' }),
  storyHint: 'Export a tall 9:16 story card instead of the square card',
  again: 'Sing it again',
  // A link to the exercises of MercuryPitch, a name.
  train: 'Train in MercuryPitch',
} as const

export type GlassResultsMessages = typeof EN

/**
 * The longest text each tight place holds, drawn at its full length in English
 * and in Spanish at 390 by 844:
 *
 *   target, reps,      capitals of Inter at 9.5 px, over a figure in a small
 *   precision,         box. Two boxes share a row of 284 px, which leaves
 *   bestLock           each name 112 px
 *   integrity          the same, over the last figure: no longer than it is
 *   share, copy,       a button's words, Outfit 600 at 15 px, in 226 px
 *   again, train
 *   story              the same at 11 px, in 260 px
 */
const BUDGETS = {
  target: 13,
  reps: 13,
  precision: 13,
  bestLock: 13,
  integrity: 15,
  share: 27,
  copy: 27,
  story: 44,
  again: 27,
  train: 27,
} as const

export const GLASS_RESULTS = /* @__PURE__ */ defineCopy(
  'i18n:glass-results',
  EN,
  {
    es: () => import('./glass-results.messages.es'),
    de: () => import('./glass-results.messages.de'),
    fr: () => import('./glass-results.messages.fr'),
    it: () => import('./glass-results.messages.it'),
    hr: () => import('./glass-results.messages.hr'),
  },
  { budgets: BUDGETS },
)
