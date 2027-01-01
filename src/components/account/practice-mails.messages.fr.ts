// ============================================================
// Practice mails, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// What one has practiced is `ta pratique`, and what the app has kept of it,
// `tes séances`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PracticeMailsMessages } from './practice-mails.messages'

export const MESSAGES = registerCatalog('i18n:practice-mails.fr', {
  title: 'E-\u2060mails sur ta pratique',
  about:
    'Deux la première semaine, puis un par semaine au maximum\u00a0: tes séances ou le défi de la semaine. Chaque e-\u2060mail contient un lien pour ne plus en recevoir.',
  turnedOn: 'E-\u2060mails sur ta pratique activés',
  turnedOff: 'E-\u2060mails sur ta pratique désactivés',
  question:
    'Un e-\u2060mail le lundi sur tes séances de la\u00a0semaine\u00a0?',
  yes: 'Oui, merci',
  no: 'Non, merci',
  close: 'Fermer',
} satisfies Translation<PracticeMailsMessages>)
