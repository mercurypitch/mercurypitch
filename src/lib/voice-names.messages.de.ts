// ============================================================
// The six voice types by name, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// noun keeps its capital inside a sentence, so the three lists are the same.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceNamesMessages } from './voice-names.messages'

export const MESSAGES = registerCatalog('i18n:voice-names.de', {
  name: select({
    soprano: 'Sopran',
    'mezzo-soprano': 'Mezzosopran',
    alto: 'Alt',
    tenor: 'Tenor',
    baritone: 'Bariton',
    bass: 'Bass',
  }),
  nameInLine: select({
    soprano: 'Sopran',
    'mezzo-soprano': 'Mezzosopran',
    alto: 'Alt',
    tenor: 'Tenor',
    baritone: 'Bariton',
    bass: 'Bass',
  }),
  nameInList: select({
    soprano: 'Sopran',
    'mezzo-soprano': 'Mezzosopran',
    alto: 'Alt',
    tenor: 'Tenor',
    baritone: 'Bariton',
    bass: 'Bass',
  }),
} satisfies Translation<VoiceNamesMessages>)
