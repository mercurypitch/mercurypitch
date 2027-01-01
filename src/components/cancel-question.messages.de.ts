// ============================================================
// The question before a song in work is ended, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { CancelQuestionMessages } from './cancel-question.messages'

export const MESSAGES = registerCatalog('i18n:cancel-question.de', {
  title: 'Diesen Song abbrechen?',
  losesMinutes: plural({
    one: '{n}\u00a0Minute Arbeit ginge verloren.',
    other: '{n}\u00a0Minuten Arbeit gingen verloren.',
  }),
  losesCredit: 'Das Guthaben für diesen Song wäre weg.',
  stop: 'Abbrechen',
  keepGoing: 'Weitermachen',
} satisfies Translation<CancelQuestionMessages>)
