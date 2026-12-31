// Long note in Croatian (hr-HR): its best, as the Sing screen's way in says it.
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteEntryMessages } from './long-note-entry.messages'

export const MESSAGES = registerCatalog('i18n:long-note-entry.hr', {
  best: 'Rekord: {seconds}',
} satisfies Translation<LongNoteEntryMessages>)
