// ============================================================
// The confirm dialog's own words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConfirmDialogMessages } from './confirm-dialog.messages'

export const MESSAGES = registerCatalog('i18n:confirm-dialog.es', {
  cancel: 'Cancelar',
  delete: 'Eliminar',
  typePhrase: 'Escribe {phrase} para confirmar',
} satisfies Translation<ConfirmDialogMessages>)
