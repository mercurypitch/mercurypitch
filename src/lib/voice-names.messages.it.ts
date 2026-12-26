// ============================================================
// The six voice types by name, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// The names of the voices, not of who has them: a contralto is a woman and
// a masculine noun, so each stands after `voce di` or a colon.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceNamesMessages } from './voice-names.messages'

export const MESSAGES = registerCatalog('i18n:voice-names.it', {
  name: select({
    soprano: 'Soprano',
    'mezzo-soprano': 'Mezzosoprano',
    alto: 'Contralto',
    tenor: 'Tenore',
    baritone: 'Baritono',
    bass: 'Basso',
  }),
  nameInLine: select({
    soprano: 'soprano',
    'mezzo-soprano': 'mezzosoprano',
    alto: 'contralto',
    tenor: 'tenore',
    baritone: 'baritono',
    bass: 'basso',
  }),
  nameInList: select({
    soprano: 'soprano',
    'mezzo-soprano': 'mezzosoprano',
    alto: 'contralto',
    tenor: 'tenore',
    baritone: 'baritono',
    bass: 'basso',
  }),
} satisfies Translation<VoiceNamesMessages>)
