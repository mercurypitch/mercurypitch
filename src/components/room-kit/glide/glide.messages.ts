// ============================================================
// The glide rooms' shared words, the messages: the best, and a stop's line
// ============================================================
//
// TRANSLATOR NOTE. Lip roll and Ng slides are rooms where the singer
// glides over a world of arches (waves, a bridge) and each arch sung well
// lights up. Their result is the share of the world lit, a whole per cent.
// These are the words both rooms say the same way; each room's other words
// are its own.
//
// `{best}` and `{pct}` are whole numbers, written before the per cent sign
// as the English has it.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Under a result's chips: this take lit more than the level's best.
  newBest: 'New best',
  // Under a result's chips: the level's best so far.
  bestPct: 'Best {best}%',
  // A stop of the Warm-up hands this to the Warm-up's path, which shows it
  // under the room's name once the stop is sung: the share lit.
  litLine: '{pct}% lit',
} as const

export type GlideMessages = typeof EN

export const GLIDE = /* @__PURE__ */ defineCopy('i18n:glide', EN)
