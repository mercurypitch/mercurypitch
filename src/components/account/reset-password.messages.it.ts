// ============================================================
// A new password, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ResetPasswordMessages } from './reset-password.messages'

export const MESSAGES = registerCatalog('i18n:reset-password.it', {
  backToApp: 'Torna all’app',
  titleReset: 'Reimposta la password',
  titleChoose: 'Scegli una nuova\u00a0password',
  titleDone: 'Password aggiornata',
  titleInbox: 'Controlla la posta',
  checking: 'Verifica del link…',
  invalid:
    'Questo link non è valido o è scaduto. Ogni link dura 2\u00a0ore e si può usare una volta\u00a0sola.',
  requestNew: 'Richiedi un nuovo link',
  almost: 'Ci sei quasi. Scegli una nuova password per il tuo\u00a0account.',
  newPassword: 'Nuova password',
  passwordHint: 'Almeno 8\u00a0caratteri',
  hide: 'Nascondi la password',
  show: 'Mostra la password',
  confirmLabel: 'Conferma la nuova password',
  confirmHint: 'Ripeti la nuova password',
  notValid: 'La password non rispetta ancora i\u00a0requisiti.',
  noMatch: 'Le password non corrispondono',
  saving: 'Salvataggio…',
  setPassword: 'Salva la nuova password',
  doneText:
    'Per sicurezza, tutti i dispositivi sono stati disconnessi dall’account. Accedi con la nuova password per riprendere da dove avevi\u00a0lasciato.',
  signIn: 'Accedi',
  requestText:
    'Inserisci l’indirizzo email del tuo account: ti invieremo un link per scegliere una nuova\u00a0password.',
  email: 'Indirizzo email',
  emailHint: 'nome@example.com',
  sending: 'Invio…',
  sendLink: 'Invia il link',
  sentText:
    'Se esiste un account per {email}, un link è in arrivo. Scade tra 2\u00a0ore.',
} satisfies Translation<ResetPasswordMessages>)
