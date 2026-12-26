// ============================================================
// The melody library's list, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MelodyLibraryMessages } from './melody-library.messages'

export const MESSAGES = registerCatalog('i18n:melody-library.fr', {
  // An empty list, or a search that found nothing: no `résultat`, which
  // only a search has.
  empty: 'Rien n’a été trouvé.',
} satisfies Translation<MelodyLibraryMessages>)
