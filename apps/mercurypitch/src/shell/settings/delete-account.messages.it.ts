// ============================================================
// Deleting the account, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// take is a `registrazione` here: it is the sound of it that stays.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DeleteAccountMessages } from './delete-account.messages'

export const MESSAGES = registerCatalog('i18n:delete-account.it', {
  lead: 'L’eliminazione è irreversibile. Ecco cosa\u00a0succede.',
  goesTitle: 'Cosa viene eliminato',
  goesAccount: 'Il tuo account e tutti i modi per\u00a0accedere',
  goesGuest: select({
    phone: 'L’account conservato online per questo\u00a0telefono',
    iPad: 'L’account conservato online per questo\u00a0iPad',
    tablet: 'L’account conservato online per questo\u00a0tablet',
  }),
  goesHistory: 'La cronologia e le impronte vocali\u00a0dell’account',
  goesBoards:
    'I tuoi risultati nelle classifiche e gli eventuali crediti non\u00a0usati',
  appleLabel: '“Accedi con Apple” non funzionerà più con Mercury\u00a0Pitch',
  appleSub: 'Chiederemo ad Apple di dimenticare il\u00a0collegamento.',
  staysTitle: select({
    phone: 'Cosa resta su questo\u00a0telefono',
    iPad: 'Cosa resta su questo\u00a0iPad',
    tablet: 'Cosa resta su questo\u00a0tablet',
  }),
  staysLabel: 'Le tue registrazioni e le\u00a0tue\u00a0sessioni',
  staysSub: select({
    phone: 'Restano, con un nuovo identificativo per questo\u00a0telefono.',
    iPad: 'Restano, con un nuovo identificativo per questo\u00a0iPad.',
    tablet: 'Restano, con un nuovo identificativo per questo\u00a0tablet.',
  }),
  elsewhere:
    'Non hai l’app con\u00a0te? Accedi su mercurypitch.com: lo stesso pulsante è nelle\u00a0impostazioni.',
  button: 'Elimina account',
  deleting: 'Eliminazione…',
  failed: 'L’account non è stato eliminato',
  questionTitle: 'Eliminare l’account?',
  questionText:
    'Questa azione è irreversibile. Il tuo account e la cronologia che contiene verranno\u00a0eliminati.',
  questionConfirm: 'Elimina',
  deleted: select({
    phone:
      'Il tuo account è stato eliminato. Le sessioni su questo telefono restano\u00a0qui.',
    iPad: 'Il tuo account è stato eliminato. Le sessioni su questo iPad restano\u00a0qui.',
    tablet:
      'Il tuo account è stato eliminato. Le sessioni su questo tablet restano\u00a0qui.',
  }),
} satisfies Translation<DeleteAccountMessages>)
