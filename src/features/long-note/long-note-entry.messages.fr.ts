// ============================================================
// Long note, as the Sing screen's way in says it, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteEntryMessages } from './long-note-entry.messages'

export const MESSAGES = registerCatalog('i18n:long-note-entry.fr', {
  best: 'Record\u00a0: {seconds}',
} satisfies Translation<LongNoteEntryMessages>)
