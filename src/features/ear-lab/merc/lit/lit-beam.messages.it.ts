// ============================================================
// The beam's words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The beam is `una bilancia`, with two `piatti`; what sounds is what one hears.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitBeamMessages } from './lit-beam.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-beam.it', {
  // ── The instrument's name, to a screen reader ──
  level: 'Una bilancia con due piatti, in equilibrio',
  sounding: select({
    first: 'Una bilancia con due piatti: senti la prima nota',
    second: 'Una bilancia con due piatti: senti la seconda nota',
  }),
  tipped: select({
    first: 'Una bilancia che pende verso la prima nota: {leaning}; {other}',
    second: 'Una bilancia che pende verso la seconda nota: {leaning}; {other}',
  }),
  tippedAlone: select({
    first: 'Una bilancia che pende verso la prima nota: {leaning}',
    second: 'Una bilancia che pende verso la seconda nota: {leaning}',
  }),

  // ── Under each pan ──
  pan: select({ first: 'Prima', second: 'Seconda' }),
} satisfies Translation<LitBeamMessages>)
