// ============================================================
// When the account does not answer, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). What
// did not work is said of the thing, never of the singer.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AccountErrorsMessages } from './account-errors.messages'

export const MESSAGES = registerCatalog('i18n:account-errors.fr', {
  // ── Our servers did not answer ──
  noAnswer:
    'Mercury Pitch ne répond pas. Vérifie ta connexion internet et réessaie.',
  unreachable:
    'Mercury Pitch est injoignable depuis ce réseau. Cet appareil garde ce que tu enregistres, mais ta série n’avance pas.',

  // ── The session on this device ──
  suspended:
    'Ce compte est suspendu. Si tu penses que c’est une erreur, écris-nous.',
  sessionEnded:
    'Ta connexion a expiré. Connecte-toi à nouveau pour tout retrouver dans ton\u00a0compte.',
  notSignedIn: 'Aucun compte connecté',

  // ── Signing in ──
  signInFailed: 'La connexion n’a pas abouti ({status})',
  codeNotSent: 'Le code n’a pas pu être envoyé',
  codeNotValid: 'Ce code n’est pas valide',
  codeNotMatched: 'Ce code ne correspond pas',

  // ── The address and the password ──
  resendFailed: 'L’e-\u2060mail n’a pas pu être renvoyé ({status})',
  resetNotSent: 'Le lien n’a pas pu être envoyé ({status})',
  resetFailed: 'Le mot de passe n’a pas pu être modifié ({status})',

  // ── The account's settings ──
  nameNotAllowed:
    'Ce nom contient un mot qui n’est pas accepté. Choisis-en un autre.',
  deviceNotSignedOut: 'L’appareil choisi n’a pas pu être déconnecté',
  newsNotOn: 'Les nouveautés par e-\u2060mail n’ont pas pu être\u00a0activées',
  newsNotOff: 'Les nouveautés par e-\u2060mail n’ont pas pu être désactivées',
  practiceMailsNotOn:
    'Les e-\u2060mails sur ta pratique n’ont pas pu être\u00a0activés',
  practiceMailsNotOff:
    'Les e-\u2060mails sur ta pratique n’ont pas pu être désactivés',
  deleteFailed: 'Le compte n’a pas pu être supprimé ({status})',
} satisfies Translation<AccountErrorsMessages>)
