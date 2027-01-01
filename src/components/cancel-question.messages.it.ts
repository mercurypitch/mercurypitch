// ============================================================
// The question before a song in work is ended, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { CancelQuestionMessages } from './cancel-question.messages'

export const MESSAGES = registerCatalog('i18n:cancel-question.it', {
  title: 'Interrompere questa canzone?',
  losesMinutes: plural({
    one: 'Andrebbe perso {n}\u00a0minuto di lavoro.',
    many: 'Andrebbero persi {n} di minuti di lavoro.',
    other: 'Andrebbero persi {n}\u00a0minuti di lavoro.',
  }),
  losesCredit: 'Il credito di questa canzone andrebbe perso.',
  stop: 'Interrompi',
  keepGoing: 'Continua',
} satisfies Translation<CancelQuestionMessages>)
