// ============================================================
// The strip that asks to confirm the email, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { VerifyEmailMessages } from './verify-email.messages'

export const MESSAGES = registerCatalog('i18n:verify-email.fr', {
  line: 'Confirme l’adresse {email} avec le lien que nous t’avons envoyé',
  resend: 'Renvoyer le lien',
  sending: 'Envoi…',
  sent: 'C’est envoyé. Regarde tes e-\u2060mails',
  dismiss: 'Fermer',
  dismissTip: 'Fermer pour l’instant',
  confirmed: 'Adresse e-\u2060mail confirmée. Ton compte est prêt',
  expired:
    'Ce lien de confirmation a expiré. Appuie sur «\u00a0Renvoyer le lien\u00a0» pour en recevoir un nouveau',
  invalid: 'Ce lien de confirmation n’est plus valide',
  confirmFailed:
    'Ton adresse e-\u2060mail n’est pas encore confirmée. Ouvre le lien encore une fois',
  resendFailed: 'L’e-\u2060mail n’a pas pu être renvoyé',
} satisfies Translation<VerifyEmailMessages>)
