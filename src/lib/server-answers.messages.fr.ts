// ============================================================
// What the server says when it says no, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
//   Unauthorized, User not found     what they mean here: the sign-in is
//                                    over, the account is gone
//   essai                            a code typed in; `tentative` is
//                                    Legend's

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ServerAnswersMessages } from './server-answers.messages'

export const MESSAGES = registerCatalog('i18n:server-answers.fr', {
  // ── Too often ──
  too_many_requests: plural({
    one: 'Trop de demandes. Réessaie dans {n}\u00a0seconde.',
    many: 'Trop de demandes. Réessaie dans {n}\u00a0de\u00a0secondes.',
    other: 'Trop de demandes. Réessaie dans {n}\u00a0secondes.',
  }),
  too_many_attempts: plural({
    one: 'Trop d’essais. Réessaie dans {n}\u00a0seconde.',
    many: 'Trop d’essais. Réessaie dans {n}\u00a0de\u00a0secondes.',
    other: 'Trop d’essais. Réessaie dans {n}\u00a0secondes.',
  }),

  // ── Signing in ──
  credentials_invalid: 'Adresse e-\u2060mail ou mot de passe incorrect',
  email_invalid: 'Saisis une adresse e-\u2060mail valide',
  email_reserved: 'Cette adresse e-\u2060mail est réservée',
  email_code_invalid: 'Ce code n’est pas valide ou a expiré',
  captcha_failed: 'Le CAPTCHA n’a pas abouti. Réessaie.',
  two_factor_unavailable:
    'La connexion en deux étapes est indisponible pour le moment',
  two_factor_expired:
    'Cette connexion a expiré. Saisis à nouveau ton mot de passe.',
  two_factor_code_invalid:
    'Ce code ne correspond pas. Ouvre ton app d’authentification et réessaie.',
  account_suspended: 'Ce compte est suspendu.',
  test_account_inactive: select({
    expired: 'Le compte de test a expiré',
    revoked: 'Le compte de test a été fermé',
  }),

  // ── The account signed in ──
  signed_out: 'Ta connexion a expiré. Connecte-toi à nouveau.',
  account_missing: 'Ce compte n’existe plus',
  email_missing: 'Ce compte n’a pas d’adresse e-\u2060mail',
  email_unavailable: 'L’envoi d’e-\u2060mails est indisponible pour le moment',

  // ── Deleting it ──
  // `dès que ce sera fait`: after `ton compte`, `il` could be the account.
  deletion_held_for_refund:
    'Le remboursement d’un pack de crédits annulé est encore en cours. Tu pourras supprimer ton compte dès que ce sera fait.',
  deletion_held_for_mail:
    'L’e-\u2060mail confirmant l’annulation du pack de crédits n’est pas encore parti. Tu pourras supprimer ton compte juste après.',
  deletion_unavailable:
    'La suppression du compte est indisponible pour le moment',
} satisfies Translation<ServerAnswersMessages>)
