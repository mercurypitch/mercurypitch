// ============================================================
// The melody library's list, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MelodyLibraryMessages } from './melody-library.messages'

export const MESSAGES = registerCatalog('i18n:melody-library.de', {
  empty: 'Nichts gefunden.',
} satisfies Translation<MelodyLibraryMessages>)
