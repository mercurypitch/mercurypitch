// ============================================================
// Deleting the account, in German (de-DE): the loss named first
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// `Mit Apple anmelden` is Apple's own German for Sign in with Apple.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DeleteAccountMessages } from './delete-account.messages'

export const MESSAGES = registerCatalog('i18n:delete-account.de', {
  lead: 'Das Löschen lässt sich nicht rückgängig machen. Das passiert dabei.',
  goesTitle: 'Was gelöscht wird',
  goesAccount: 'Dein Konto und jede Art, dich dort anzumelden',
  goesGuest: select({
    phone: 'Das Konto, das online für dieses Handy gespeichert ist',
    iPad: 'Das Konto, das online für dieses iPad gespeichert ist',
    tablet: 'Das Konto, das online für dieses Tablet gespeichert ist',
  }),
  goesHistory: 'Der Verlauf und die Stimmabdrücke in diesem Konto',
  goesBoards: 'Einträge auf Bestenlisten und noch nicht verbrauchtes Guthaben',
  appleLabel: '„Mit Apple anmelden“ funktioniert für Mercury Pitch nicht mehr',
  appleSub: 'Apple bekommt den Auftrag, die Verknüpfung zu löschen.',
  staysTitle: select({
    phone: 'Was auf diesem Handy bleibt',
    iPad: 'Was auf diesem iPad bleibt',
    tablet: 'Was auf diesem Tablet bleibt',
  }),
  staysLabel: 'Aufnahmen und was du hier geübt hast',
  staysSub: select({
    phone: 'Beides bleibt, unter einer neuen Kennung für dieses Handy.',
    iPad: 'Beides bleibt, unter einer neuen Kennung für dieses iPad.',
    tablet: 'Beides bleibt, unter einer neuen Kennung für dieses Tablet.',
  }),
  elsewhere:
    'Die App nicht zur Hand? Derselbe Knopf steht auf mercurypitch.com in den Einstellungen, sobald du dich angemeldet hast.',
  button: 'Konto löschen',
  deleting: 'Wird gelöscht\u00a0…',
  failed: 'Das Konto konnte nicht gelöscht werden',
  questionTitle: 'Konto löschen?',
  questionText:
    'Das lässt sich nicht rückgängig machen. Dein Konto und der Verlauf darin werden gelöscht.',
  questionConfirm: 'Löschen',
  deleted: select({
    phone:
      'Dein Konto ist gelöscht. Was du auf diesem Handy geübt hast, bleibt hier.',
    iPad: 'Dein Konto ist gelöscht. Was du auf diesem iPad geübt hast, bleibt hier.',
    tablet:
      'Dein Konto ist gelöscht. Was du auf diesem Tablet geübt hast, bleibt hier.',
  }),
} satisfies Translation<DeleteAccountMessages>)
