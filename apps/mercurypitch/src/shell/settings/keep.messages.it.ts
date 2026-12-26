// ============================================================
// Keep, in Italian (it-IT): the sheet that offers an account
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KeepMessages } from './keep.messages'

export const MESSAGES = registerCatalog('i18n:keep.it', {
  notNow: 'Non ora',
  titleVoiceprint: 'Conserva l’impronta\u00a0vocale',
  titleProgress: 'Conserva i\u00a0progressi',
  voiceprintLabel: 'La tua impronta vocale',
  twin: 'La tua estensione è come quella di {twin}.',
  everywhere: 'I tuoi progressi su tutti i tuoi dispositivi e sul web',
  findRange: 'Prima trova la tua estensione. Circa 20\u00a0secondi.',
  // What the singer can open, not where it is kept: a guest's progress is
  // kept online as well.
  fact: select({
    phone:
      'Senza un account vedi i tuoi progressi solo su questo\u00a0telefono.',
    iPad: 'Senza un account vedi i tuoi progressi solo su questo\u00a0iPad.',
    tablet:
      'Senza un account vedi i tuoi progressi solo su questo\u00a0tablet.',
  }),
  email: 'Continua con l’email',
} satisfies Translation<KeepMessages>)
