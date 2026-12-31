// ============================================================
// The lit pair's words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitPairMessages } from './lit-pair.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-pair.de', {
  // ── The drawing's name, to a screen reader ──
  atRest: 'Zwei Saiten unter einer Lupe',
  sounding: select({
    first: 'Zwei Saiten unter einer Lupe: Die erste klingt',
    second: 'Zwei Saiten unter einer Lupe: Die zweite klingt',
  }),
  answer: select({
    first: 'Zwei Saiten unter einer Lupe: Die erste ist höher',
    second: 'Zwei Saiten unter einer Lupe: Die zweite ist höher',
  }),

  // ── Drawn ──
  higher: 'höher',
} satisfies Translation<LitPairMessages>)
