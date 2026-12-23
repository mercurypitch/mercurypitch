// ============================================================
// Long note's best, in Spanish (es-ES), as the Sing screen's way in says it
// ============================================================

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteEntryMessages } from './long-note-entry.messages'

export const MESSAGES = registerCatalog('i18n:long-note-entry.es', {
  best: 'Mejor: {seconds}',
} satisfies Translation<LongNoteEntryMessages>)
