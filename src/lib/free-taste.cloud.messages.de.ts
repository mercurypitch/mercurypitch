// ============================================================
// The free taste, in German (de-DE): a room's free runs, on its card
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// offer says the same word, `Gratisrunden`, when they are used up.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FreeTasteMessages } from './free-taste.cloud.messages'

export const MESSAGES = registerCatalog('i18n:free-taste-cloud.de', {
  runs: plural({ one: '{n} Gratisrunde', other: '{n} Gratisrunden' }),
  runsLeft: plural({
    one: 'Noch {n} Gratisrunde',
    other: 'Noch {n} Gratisrunden',
  }),
  runsUsed: 'Gratisrunden genutzt',

  // The Warm-up's card.
  warmUp: 'Dein kostenloses Einsingen',
  warmUpUsed: 'Kostenloses Einsingen genutzt',
} satisfies Translation<FreeTasteMessages>)
