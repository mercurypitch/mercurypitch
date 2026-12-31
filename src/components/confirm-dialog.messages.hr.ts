// ============================================================
// The confirmation dialog's own words, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConfirmDialogMessages } from './confirm-dialog.messages'

export const MESSAGES = registerCatalog('i18n:confirm-dialog.hr', {
  cancel: 'Odustani',
  delete: 'Izbriši',
  typePhrase: 'Za potvrdu upiši {phrase}',
} satisfies Translation<ConfirmDialogMessages>)
