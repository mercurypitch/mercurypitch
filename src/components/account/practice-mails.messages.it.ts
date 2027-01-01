// ============================================================
// Practice mails, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `Email` is feminine. What one has practiced is `la tua pratica`, and what
// the app has kept of it, `le tue sessioni`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PracticeMailsMessages } from './practice-mails.messages'

export const MESSAGES = registerCatalog('i18n:practice-mails.it', {
  title: 'Email sulla tua pratica',
  about:
    'Due nella prima settimana, poi al massimo una a\u00a0settimana: le tue sessioni o la sfida della settimana. In ogni email c’è un link per non riceverle più.',
  turnedOn: 'Email sulla tua pratica attivate',
  turnedOff: 'Email sulla tua pratica disattivate',
  question: 'Un’email il lunedì con le sessioni della tua\u00a0settimana?',
  yes: 'Sì, grazie',
  no: 'No, grazie',
  close: 'Chiudi',
} satisfies Translation<PracticeMailsMessages>)
