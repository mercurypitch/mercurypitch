// ============================================================
// The melody library's list, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MelodyLibraryMessages } from './melody-library.messages'

export const MESSAGES = registerCatalog('i18n:melody-library.hr', {
  // Of an empty list and of a search alike.
  empty: 'Ništa nije pronađeno.',
} satisfies Translation<MelodyLibraryMessages>)
