// ============================================================
// The Progress record's reading, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ProgressStatusMessages } from './progress-status.messages'

export const MESSAGES = registerCatalog('i18n:progress-status.it', {
  failed:
    'La pagina Progressi non si è caricata. Le sessioni conservate non sono\u00a0cambiate.',
  // `{what}` ends in `non disponibile` or `non disponibili`, so what can still
  // be seen has another word.
  partial: '{what}. Quello che si è caricato resta\u00a0visibile.',
  partialTwo:
    '{first}. {second}. Quello che si è caricato resta\u00a0visibile.',
  partialUnnamed: 'Alcuni dati non si sono\u00a0caricati.',
} satisfies Translation<ProgressStatusMessages>)
