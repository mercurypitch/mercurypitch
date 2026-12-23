// ============================================================
// Long note's best, in German (de-DE), as the Sing screen's way in says it
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteEntryMessages } from './long-note-entry.messages'

export const MESSAGES = registerCatalog('i18n:long-note-entry.de', {
  best: 'Bestwert {seconds}',
} satisfies Translation<LongNoteEntryMessages>)
