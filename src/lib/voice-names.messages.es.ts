// ============================================================
// The six voice types by name, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Said of the voice, never of the singer: `tu rango de tenor`. A list inside a
// sentence takes small letters, as the name alone in it does.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceNamesMessages } from './voice-names.messages'

export const MESSAGES = registerCatalog('i18n:voice-names.es', {
  name: select({
    soprano: 'Soprano',
    'mezzo-soprano': 'Mezzosoprano',
    alto: 'Contralto',
    tenor: 'Tenor',
    baritone: 'Barítono',
    bass: 'Bajo',
  }),
  nameInLine: select({
    soprano: 'soprano',
    'mezzo-soprano': 'mezzosoprano',
    alto: 'contralto',
    tenor: 'tenor',
    baritone: 'barítono',
    bass: 'bajo',
  }),
  nameInList: select({
    soprano: 'soprano',
    'mezzo-soprano': 'mezzosoprano',
    alto: 'contralto',
    tenor: 'tenor',
    baritone: 'barítono',
    bass: 'bajo',
  }),
} satisfies Translation<VoiceNamesMessages>)
