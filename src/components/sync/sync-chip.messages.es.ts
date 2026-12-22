// ============================================================
// The sync chip, in Spanish (es-ES): a transfer behind a closed dialog
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SyncChipMessages } from './sync-chip.messages'

export const MESSAGES = registerCatalog('i18n:sync-chip.es', {
  open: 'Abrir la ventana de sincronización',
} satisfies Translation<SyncChipMessages>)
