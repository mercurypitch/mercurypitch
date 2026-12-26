// ============================================================
// The six voice types by name, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). Each
// is said of the voice, whoever sings (`une voix de baryton`), and inside a
// sentence it has no capital.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceNamesMessages } from './voice-names.messages'

export const MESSAGES = registerCatalog('i18n:voice-names.fr', {
  name: select({
    soprano: 'Soprano',
    'mezzo-soprano': 'Mezzo-soprano',
    alto: 'Alto',
    tenor: 'Ténor',
    baritone: 'Baryton',
    bass: 'Basse',
  }),
  nameInLine: select({
    soprano: 'soprano',
    'mezzo-soprano': 'mezzo-soprano',
    alto: 'alto',
    tenor: 'ténor',
    baritone: 'baryton',
    bass: 'basse',
  }),
  nameInList: select({
    soprano: 'soprano',
    'mezzo-soprano': 'mezzo-soprano',
    alto: 'alto',
    tenor: 'ténor',
    baritone: 'baryton',
    bass: 'basse',
  }),
} satisfies Translation<VoiceNamesMessages>)
