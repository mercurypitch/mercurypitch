// ============================================================
// Confirming an email address, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { VerifyEmailMessages } from './verify-email.messages'

export const MESSAGES = registerCatalog('i18n:verify-email.hr', {
  line: 'Potvrdi adresu e-\u2060pošte: poslali smo poveznicu na {email}',
  resend: 'Pošalji ponovo',
  sending: 'Slanje…',
  sent: 'Poslano. Provjeri pristiglu poštu',
  dismiss: 'Zatvori',
  dismissTip: 'Zatvori zasad',
  confirmed: 'Adresa e-\u2060pošte je potvrđena. Tvoj račun je\u00a0spreman.',
  expired:
    'Ta poveznica za potvrdu je istekla. Dodirni „Pošalji ponovo” i stići će ti\u00a0nova.',
  invalid: 'Ta poveznica za potvrdu više ne\u00a0vrijedi',
  confirmFailed:
    'Adresa e-\u2060pošte još nije potvrđena. Otvori poveznicu još\u00a0jednom.',
  resendFailed: 'Nova poveznica nije poslana',
} satisfies Translation<VerifyEmailMessages>)
