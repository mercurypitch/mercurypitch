// ============================================================
// The subscription in Settings, in French (fr-FR): see it, manage it, and
// what deleting an account does not do
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CloudGroupMessages } from './cloud-group.cloud.messages'

export const MESSAGES = registerCatalog('i18n:cloud-group.fr', {
  // ── Rows in Settings ──
  seePlan: 'Voir l’abonnement',
  manage: 'Gérer l’abonnement',
  manageFailed:
    'La page de l’abonnement n’a pas pu s’ouvrir. Réessaie dans un instant.',

  // ── On the Delete account screen ──
  // Money: each of these says it as the English does.
  deleteTitle: 'Si tu as un abonnement Mercury Pitch Cloud',
  deleteLabel: 'Si tu supprimes ton compte, l’abonnement continue',
  // `l’abonnement` each time: `le` could be the account as well.
  deleteLine:
    'Apple ou Google facture l’abonnement et continue de le facturer tant que tu ne l’as pas annulé chez eux. Annule donc l’abonnement avant de supprimer ton compte.',
} satisfies Translation<CloudGroupMessages>)
