// ============================================================
// The free runs of Merc's rooms, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A run is a `ronda`. On an Ear Lab card what is left has no room for the word:
// "3 rondas gratis" has just said it, and `gratis` serves any number.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FreeTasteMessages } from './free-taste.cloud.messages'

export const MESSAGES = registerCatalog('i18n:free-taste-cloud.es', {
  runs: plural({
    one: '{n} ronda gratis',
    many: '{n} de rondas gratis',
    other: '{n} rondas gratis',
  }),
  runsLeft: plural({
    one: 'Queda {n} gratis',
    many: 'Quedan {n} gratis',
    other: 'Quedan {n} gratis',
  }),
  runsUsed: 'Rondas gratis usadas',

  // The Warm-up's card.
  warmUp: 'Tu calentamiento gratis',
  warmUpUsed: 'Calentamiento gratis usado',
} satisfies Translation<FreeTasteMessages>)
