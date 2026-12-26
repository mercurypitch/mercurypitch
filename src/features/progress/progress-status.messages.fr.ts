// ============================================================
// The Progress record's reading, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ProgressStatusMessages } from './progress-status.messages'

export const MESSAGES = registerCatalog('i18n:progress-status.fr', {
  failed:
    'Tes progrès n’ont pas pu être chargés. Les séances gardées n’ont pas\u00a0changé.',
  partial: '{what}. Les données disponibles restent\u00a0affichées.',
  partialTwo:
    '{first}. {second}. Les données disponibles restent\u00a0affichées.',
  partialUnnamed: 'Certaines données récentes n’ont pas pu être\u00a0chargées.',
} satisfies Translation<ProgressStatusMessages>)
