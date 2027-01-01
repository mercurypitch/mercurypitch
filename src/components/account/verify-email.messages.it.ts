// ============================================================
// The strip that asks to confirm the email, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { VerifyEmailMessages } from './verify-email.messages'

export const MESSAGES = registerCatalog('i18n:verify-email.it', {
  line: 'Conferma la tua email: abbiamo inviato un link a {email}',
  resend: 'Invia di nuovo',
  sending: 'Invio…',
  sent: 'Email inviata. Controlla la posta',
  dismiss: 'Chiudi',
  // Not `questa sessione`, which is a run of practice.
  dismissTip: 'Chiudi per ora',
  confirmed: 'Email confermata. Il tuo account è pronto',
  expired:
    'Questo link di conferma è scaduto. Tocca “Invia di nuovo” per riceverne uno nuovo',
  invalid: 'Questo link di conferma non è più valido',
  confirmFailed: 'La tua email non è ancora confermata. Apri di nuovo il link',
  resendFailed: 'L’email non è stata inviata di nuovo',
} satisfies Translation<VerifyEmailMessages>)
