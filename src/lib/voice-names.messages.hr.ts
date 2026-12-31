// ============================================================
// The six voice types by name, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
//
// The names of the voices, not of who has them, and none takes an ending
// here: each stands after a colon or as the predicate of `glas`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceNamesMessages } from './voice-names.messages'

export const MESSAGES = registerCatalog('i18n:voice-names.hr', {
  name: select({
    soprano: 'Sopran',
    'mezzo-soprano': 'Mezzosopran',
    alto: 'Alt',
    tenor: 'Tenor',
    baritone: 'Bariton',
    bass: 'Bas',
  }),
  nameInLine: select({
    soprano: 'sopran',
    'mezzo-soprano': 'mezzosopran',
    alto: 'alt',
    tenor: 'tenor',
    baritone: 'bariton',
    bass: 'bas',
  }),
  nameInList: select({
    soprano: 'sopran',
    'mezzo-soprano': 'mezzosopran',
    alto: 'alt',
    tenor: 'tenor',
    baritone: 'bariton',
    bass: 'bas',
  }),
} satisfies Translation<VoiceNamesMessages>)
