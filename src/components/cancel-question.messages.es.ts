// ============================================================
// The question before a song in work is ended, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { CancelQuestionMessages } from './cancel-question.messages'

export const MESSAGES = registerCatalog('i18n:cancel-question.es', {
  title: '¿Parar esta canción?',
  losesMinutes: plural({
    one: 'Se perdería {n}\u00a0minuto de trabajo.',
    many: 'Se perderían {n} de minutos de trabajo.',
    other: 'Se perderían {n}\u00a0minutos de trabajo.',
  }),
  losesCredit: 'Se perdería el crédito de esta canción.',
  stop: 'Parar',
  keepGoing: 'Seguir',
} satisfies Translation<CancelQuestionMessages>)
