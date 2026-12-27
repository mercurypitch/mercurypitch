// ============================================================
// The melody library's list, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MelodyLibraryMessages } from './melody-library.messages'

export const MESSAGES = registerCatalog('i18n:melody-library.it', {
  // An empty list, or a search that found nothing: no `risultato`, which
  // would be a run's.
  empty: 'Non è stato trovato niente.',
} satisfies Translation<MelodyLibraryMessages>)
