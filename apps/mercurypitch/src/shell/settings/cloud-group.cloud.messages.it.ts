// ============================================================
// The subscription in Settings, in Italian (it-IT): see it, manage it, and
// what deleting an account does not do
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CloudGroupMessages } from './cloud-group.cloud.messages'

export const MESSAGES = registerCatalog('i18n:cloud-group.it', {
  // ── Rows in Settings ──
  // `Mostra l’abbonamento` would show one to a singer who has none.
  seePlan: 'Scopri l’abbonamento',
  manage: 'Gestisci abbonamento',
  manageFailed:
    'La pagina dell’abbonamento non si è aperta. Riprova tra un momento.',

  // ── On the Delete account screen ──
  // LEGAL. Money: each of these says it as the English does. The subscription
  // is named again beside the account, since `lo` could be either.
  deleteTitle: 'Se hai un abbonamento a Mercury\u00a0Pitch\u00a0Cloud',
  deleteLabel: 'Se elimini l’account, l’abbonamento\u00a0continua',
  deleteLine:
    'L’abbonamento è addebitato da Apple o da Google, e gli addebiti continuano finché non lo annulli tramite Apple o Google. Quindi annulla l’abbonamento prima di eliminare\u00a0l’account.',
} satisfies Translation<CloudGroupMessages>)
