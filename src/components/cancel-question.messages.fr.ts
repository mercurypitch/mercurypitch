// ============================================================
// The question before a song in work is ended, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { CancelQuestionMessages } from './cancel-question.messages'

export const MESSAGES = registerCatalog('i18n:cancel-question.fr', {
  title: 'Arrêter cette chanson\u00a0?',
  losesMinutes: plural({
    one: '{n}\u00a0minute de travail serait perdue.',
    many: '{n} de minutes de travail seraient perdues.',
    other: '{n}\u00a0minutes de travail seraient perdues.',
  }),
  losesCredit: 'Le crédit de cette chanson serait perdu.',
  stop: 'Arrêter',
  keepGoing: 'Continuer',
} satisfies Translation<CancelQuestionMessages>)
