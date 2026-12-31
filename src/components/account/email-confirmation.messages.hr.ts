// ============================================================
// Confirming the email in Settings, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// words for sending and for the inbox are verify-email.messages.hr.ts's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EmailConfirmationMessages } from './email-confirmation.messages'

export const MESSAGES = registerCatalog('i18n:email-confirmation.hr', {
  title: 'Potvrda adrese e-\u2060pošte',
  text: 'Adresa {email} još nije potvrđena. Poveznica je u\u00a0e-\u2060pošti koju smo ti poslali. Ako nije stigla, zatraži novu\u00a0poveznicu.',
  resend: 'Pošalji novu poveznicu za potvrdu',
  sent: 'Poslano. Provjeri pristiglu\u00a0poštu.',
  failed: 'Nova poveznica nije poslana. Pokušaj ponovo za koji\u00a0trenutak.',
} satisfies Translation<EmailConfirmationMessages>)
