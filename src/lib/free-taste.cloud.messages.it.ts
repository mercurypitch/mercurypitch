// ============================================================
// The free taste, in Italian (it-IT): a room's free runs, on its card
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// A room gives three free runs at most, so the form for whole millions
// never shows. It goes without its `di`, which is one letter over the slot.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FreeTasteMessages } from './free-taste.cloud.messages'

export const MESSAGES = registerCatalog('i18n:free-taste-cloud.it', {
  runs: plural({
    one: '{n}\u00a0sessione gratuita',
    many: '{n}\u00a0sessioni gratuite',
    other: '{n}\u00a0sessioni gratuite',
  }),
  // The chip counts down with the noun alone, 3, 2, 1, 0:
  // `Resta 1 sessione gratuita` is over its 23 characters.
  runsLeft: plural({
    one: '{n}\u00a0sessione gratuita',
    many: '{n}\u00a0sessioni gratuite',
    other: '{n}\u00a0sessioni gratuite',
  }),
  runsUsed: '0\u00a0sessioni gratuite',

  // The Warm-up's card.
  warmUp: 'Il tuo riscaldamento gratuito',
  warmUpUsed: 'Riscaldamento gratuito usato',
} satisfies Translation<FreeTasteMessages>)
