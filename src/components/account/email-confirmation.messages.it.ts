// ============================================================
// Confirming the email in Settings, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). The
// words for sending and for the inbox are verify-email.messages.it.ts's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EmailConfirmationMessages } from './email-confirmation.messages'

export const MESSAGES = registerCatalog('i18n:email-confirmation.it', {
  title: 'Conferma dell’email',
  text: 'L’indirizzo {email} non è ancora confermato. Il link è nell’email che ti abbiamo inviato. Se non è arrivata, chiedine\u00a0un’altra.',
  resend: 'Invia di nuovo l’email di conferma',
  sent: 'Email inviata. Controlla la posta.',
  failed: 'L’email non è partita. Riprova tra un\u00a0momento.',
} satisfies Translation<EmailConfirmationMessages>)
