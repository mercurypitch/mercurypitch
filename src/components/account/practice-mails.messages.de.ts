// ============================================================
// Practice mails, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// `üben` is what one does here, and a mail about it is one `zum Üben`. Product
// updates are turned off with `abbestellen`, and so are these.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PracticeMailsMessages } from './practice-mails.messages'

export const MESSAGES = registerCatalog('i18n:practice-mails.de', {
  title: 'E-\u2060Mails zum Üben',
  about:
    'Zwei in deiner ersten Woche, danach höchstens eine pro Woche: was du geübt hast oder die Challenge der Woche. In jeder E-\u2060Mail ist ein Link, mit dem du sie abbestellst.',
  turnedOn: 'E-\u2060Mails zum Üben eingeschaltet',
  turnedOff: 'E-\u2060Mails zum Üben ausgeschaltet',
  question: 'Montags eine E-\u2060Mail mit dem, was du geübt\u00a0hast?',
  yes: 'Ja, gern',
  no: 'Nein, danke',
  close: 'Schließen',
} satisfies Translation<PracticeMailsMessages>)
