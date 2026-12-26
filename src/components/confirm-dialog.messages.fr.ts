// ============================================================
// The confirm dialog, in French (fr-FR): the words it has of its own
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConfirmDialogMessages } from './confirm-dialog.messages'

export const MESSAGES = registerCatalog('i18n:confirm-dialog.fr', {
  cancel: 'Annuler',
  delete: 'Supprimer',
  typePhrase: 'Saisis {phrase} pour confirmer',
} satisfies Translation<ConfirmDialogMessages>)
