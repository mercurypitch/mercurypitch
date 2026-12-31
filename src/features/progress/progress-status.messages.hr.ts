// ============================================================
// The Progress record's reading, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ProgressStatusMessages } from './progress-status.messages'

export const MESSAGES = registerCatalog('i18n:progress-status.hr', {
  failed:
    'Stranica Napredak se nije učitala. Spremljeni rezultati se nisu\u00a0promijenili.',
  // `{what}` says what is not available, so what is still there has a verb
  // of its own.
  partial: '{what}. Ono što se učitalo i\u00a0dalje\u00a0vidiš.',
  partialTwo: '{first}. {second}. Ono što se učitalo i\u00a0dalje\u00a0vidiš.',
  partialUnnamed: 'Dio podataka se nije\u00a0učitao.',
} satisfies Translation<ProgressStatusMessages>)
