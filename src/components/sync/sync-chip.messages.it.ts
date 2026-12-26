// ============================================================
// The song sync's chip, in Italian (it-IT): its tooltip
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SyncChipMessages } from './sync-chip.messages'

export const MESSAGES = registerCatalog('i18n:sync-chip.it', {
  open: 'Apri la sincronizzazione',
} satisfies Translation<SyncChipMessages>)
