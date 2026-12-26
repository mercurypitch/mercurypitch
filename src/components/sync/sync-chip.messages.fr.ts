// ============================================================
// The song sync's chip, in French (fr-FR): its tooltip
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SyncChipMessages } from './sync-chip.messages'

export const MESSAGES = registerCatalog('i18n:sync-chip.fr', {
  open: 'Ouvrir la synchronisation',
} satisfies Translation<SyncChipMessages>)
