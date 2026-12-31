// ============================================================
// Setting a new password, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// page's title says what is done here, `Postavi novu lozinku`, before the
// link and after it; its button says `Spremi`, as every button that keeps
// something.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ResetPasswordMessages } from './reset-password.messages'

export const MESSAGES = registerCatalog('i18n:reset-password.hr', {
  backToApp: 'Natrag u aplikaciju',
  titleReset: 'Postavi novu lozinku',
  titleChoose: 'Postavi novu lozinku',
  titleDone: 'Lozinka je promijenjena',
  titleInbox: 'Provjeri pristiglu\u00a0poštu',
  checking: 'Provjera poveznice…',
  invalid:
    'Ova poveznica ne vrijedi ili je istekla. Svaka vrijedi 2\u00a0sata i može se iskoristiti samo\u00a0jednom.',
  requestNew: 'Zatraži novu poveznicu',
  almost: 'Skoro gotovo. Odaberi novu lozinku za svoj\u00a0račun.',
  newPassword: 'Nova lozinka',
  passwordHint: 'Najmanje 8\u00a0znakova',
  hide: 'Sakrij lozinku',
  show: 'Prikaži lozinku',
  confirmLabel: 'Potvrdi novu lozinku',
  confirmHint: 'Ponovi novu lozinku',
  notValid: 'Lozinka još ne ispunjava sva\u00a0pravila.',
  noMatch: 'Lozinke se ne podudaraju',
  saving: 'Spremanje…',
  setPassword: 'Spremi novu lozinku',
  doneText:
    'Radi sigurnosti odjavljeni su svi uređaji. Prijavi se novom lozinkom i\u00a0nastavi ondje gdje je\u00a0stalo.',
  signIn: 'Prijavi se',
  requestText:
    'Upiši adresu e-\u2060pošte svog računa i poslat ćemo ti poveznicu za novu\u00a0lozinku.',
  email: 'Adresa e-\u2060pošte',
  emailHint: 'ime@example.com',
  sending: 'Slanje…',
  sendLink: 'Pošalji poveznicu',
  sentText:
    'Ako postoji račun s adresom {email}, poveznica za novu lozinku je na putu. Vrijedi 2\u00a0sata.',
} satisfies Translation<ResetPasswordMessages>)
