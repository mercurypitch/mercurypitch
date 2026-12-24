// ============================================================
// The question before something is gone, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConfirmDialogMessages } from './confirm-dialog.messages'

export const MESSAGES = registerCatalog('i18n:confirm-dialog.de', {
  cancel: 'Abbrechen',
  delete: 'Löschen',
  typePhrase: 'Gib zur Bestätigung {phrase} ein',
} satisfies Translation<ConfirmDialogMessages>)
