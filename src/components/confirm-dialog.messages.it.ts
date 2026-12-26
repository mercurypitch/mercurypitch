// ============================================================
// The confirm dialog, in Italian (it-IT): the words it has of its own
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConfirmDialogMessages } from './confirm-dialog.messages'

export const MESSAGES = registerCatalog('i18n:confirm-dialog.it', {
  cancel: 'Annulla',
  delete: 'Elimina',
  typePhrase: 'Scrivi {phrase} per confermare',
} satisfies Translation<ConfirmDialogMessages>)
