// ============================================================
// An account to keep the voiceprints in, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). No
// article stands before a day, since it would change before 8 and 11 (section
// 5): the gift `scade`, and then comes the date.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MirrorAccountMessages } from './mirror-account.messages'

export const MESSAGES = registerCatalog('i18n:mirror-account.it', {
  title: 'Conserva le impronte\u00a0vocali',
  body: 'Con un account gratuito le conservi tutte, compresa questa, e le ritrovi su ogni dispositivo in\u00a0cui\u00a0accedi.',
  create: 'Crea il mio account\u00a0gratuito',
  opening: 'Apertura…',
  noForm:
    'Il modulo non si è caricato. Controlla la connessione e ricarica la pagina: la tua impronta vocale resta conservata\u00a0qui.',
  gift: 'Regalo di lancio',
  until: 'scade: {date}',
  canceled: 'Accesso con Google annullato.',
} satisfies Translation<MirrorAccountMessages>)
