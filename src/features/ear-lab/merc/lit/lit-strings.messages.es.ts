// ============================================================
// The two strings, Beat Hunt's instrument, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitStringsMessages } from './lit-strings.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-strings.es', {
  // ── Drawn on the two panels ──
  pair: select({ first: 'Par 1', second: 'Par 2' }),
  // The rate after it says `batimientos` already.
  beating: 'Desafinado · {rate}',
  inTune: 'Afinado',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Dos cuerdas de luz, en reposo',
  sounding: select({
    first: 'Dos cuerdas de luz: suena el primer par',
    second: 'Dos cuerdas de luz: suena el segundo par',
  }),
  told: select({
    first: 'Dos cuerdas de luz: el desafinado era el primer par, {rate}',
    second: 'Dos cuerdas de luz: el desafinado era el segundo par, {rate}',
  }),
} satisfies Translation<LitStringsMessages>)
