// ============================================================
// The subscription in Settings, in Italian (it-IT): see it, manage it, and
// what deleting an account does not do
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { CloudGroupMessages } from './cloud-group.cloud.messages'

export const MESSAGES = registerCatalog('i18n:cloud-group.it', {
  // ── Rows in Settings ──
  // `Mostra l’abbonamento` would show one to a singer who has none.
  seePlan: 'Scopri l’abbonamento',
  manage: 'Gestisci abbonamento',
  managePath: select({
    appStore:
      'Se l’App Store non si è aperto: Impostazioni, il tuo nome, Abbonamenti.',
    googlePlay:
      'Se Google Play non si è aperto: la tua foto nell’app, Pagamenti e abbonamenti.',
  }),

  // ── The first row while the device is signed out of an account ──
  onAccount: 'Abbonamento sul tuo account',
  onAccountLine: 'Accedi per usare le tue canzoni',
  onPhone: 'Abbonamento con il tuo account Apple',
  onPhoneWithout: 'Non ancora su questo account Mercury Pitch',
  signedOut: 'Account scollegato',
  signedOutLine: 'Accedi per vedere l’abbonamento',

  // ── On the Delete account screen ──
  // LEGAL. Money: each of these says it as the English does. The subscription
  // is named again beside the account, since `lo` could be either.
  deleteTitle: 'Se hai un abbonamento a Mercury\u00a0Pitch\u00a0Cloud',
  deleteLabel: 'Se elimini l’account, l’abbonamento\u00a0continua',
  deleteLine:
    'L’abbonamento è addebitato da Apple o da Google, e gli addebiti continuano finché non lo annulli tramite Apple o Google. Quindi annulla l’abbonamento prima di eliminare\u00a0l’account.',
} satisfies Translation<CloudGroupMessages>)
