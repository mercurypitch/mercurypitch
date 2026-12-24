// ============================================================
// The sync chip, in German (de-DE): its tooltip
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SyncChipMessages } from './sync-chip.messages'

export const MESSAGES = registerCatalog('i18n:sync-chip.de', {
  open: 'Synchronisierung öffnen',
} satisfies Translation<SyncChipMessages>)
