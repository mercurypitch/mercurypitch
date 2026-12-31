// ============================================================
// Confirming the email in Settings, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). The
// words for sending and for the inbox are verify-email.messages.fr.ts's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EmailConfirmationMessages } from './email-confirmation.messages'

export const MESSAGES = registerCatalog('i18n:email-confirmation.fr', {
  title: 'Confirmation de l’adresse e-\u2060mail',
  text: 'L’adresse {email} n’est pas encore confirmée. Le lien est dans l’e-\u2060mail que nous t’avons envoyé. Si tu n’as rien reçu, demande un nouveau\u00a0lien.',
  resend: 'Renvoyer le lien de confirmation',
  sent: 'C’est envoyé. Regarde tes e-\u2060mails.',
  failed: 'L’e-\u2060mail n’a pas pu être renvoyé. Réessaie dans un instant.',
} satisfies Translation<EmailConfirmationMessages>)
