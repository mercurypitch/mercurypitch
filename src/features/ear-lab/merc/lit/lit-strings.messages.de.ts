// ============================================================
// The two strings, Beat Hunt's instrument, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitStringsMessages } from './lit-strings.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-strings.de', {
  // ── Drawn on the two panels ──
  pair: select({ first: 'Paar 1', second: 'Paar 2' }),
  // The rate after it counts them: `5,6 pro Sekunde`, `eine alle 1,4 s`.
  beating: 'Schwebungen · {rate}',
  inTune: 'Rein',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Zwei Saiten aus Licht, unbewegt',
  sounding: select({
    first: 'Zwei Saiten aus Licht, das erste Paar klingt',
    second: 'Zwei Saiten aus Licht, das zweite Paar klingt',
  }),
  told: select({
    first: 'Zwei Saiten aus Licht: Das erste Paar hatte Schwebungen, {rate}',
    second: 'Zwei Saiten aus Licht: Das zweite Paar hatte Schwebungen, {rate}',
  }),
} satisfies Translation<LitStringsMessages>)
