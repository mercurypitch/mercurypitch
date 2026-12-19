// ============================================================
// The glide rooms' shared words, the messages: the best, a stop's line, a
// chip heard
// ============================================================
//
// TRANSLATOR NOTE. Lip roll and Ng slides are rooms where the singer
// glides over a world of arches (waves, a bridge) and each arch sung well
// lights up. Their result is the share of the world lit, a whole per cent.
// These are the words both rooms say the same way; each room's other words
// are its own.
//
// `{best}` and `{pct}` are whole numbers, written before the per cent sign
// as the English has it. `{chip}` is one of a room's chips, as the room
// words it ("Wave 2 of 3", "No breaks", "Tops 2 of 3").

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Under a result's chips: this take lit more than the level's best.
  newBest: 'New best',
  // Under a result's chips: the level's best so far.
  bestPct: 'Best {best}%',
  // A stop of the Warm-up hands this to the Warm-up's path, which shows it
  // under the room's name once the stop is sung: the share lit.
  litLine: '{pct}% lit',
  // What a screen reader hears of a chip, from the room's one live region:
  // the chip during a run, before Merc's line, and each chip at a result,
  // after the share lit. One sentence of its own: end it as your language
  // ends one.
  chipSaid: '{chip}.',
} as const

export type GlideMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the best's line, one line under a result's chips
 * across the room's head, 262 px in Lip roll, in Inter 600 at 14 px
 * (7.03 px a character, the wider of an English and a Spanish sample).
 *
 * A stop's line on the Warm-up's path never wraps and grows away from its
 * stop: 104.8 px to the screen's 16 px margin under Ng slides' name, 105.5
 * px under Lip roll's, in Inter 400 at 13 px (6.42): 16 characters as
 * drawn. `{pct}` draws three at most ("100"), two under as written.
 */
const BUDGETS = {
  newBest: 37,
  bestPct: 37,
  litLine: 18,
} as const

export const GLIDE = /* @__PURE__ */ defineCopy(
  'i18n:glide',
  EN,
  {},
  { budgets: BUDGETS },
)
