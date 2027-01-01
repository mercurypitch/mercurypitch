// ============================================================
// The question before a song in work is ended, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { CancelQuestionMessages } from './cancel-question.messages'

export const MESSAGES = registerCatalog('i18n:cancel-question.hr', {
  title: 'Zaustaviti ovu pjesmu?',
  losesMinutes: plural({
    one: 'Izgubila bi se {n}\u00a0minuta rada.',
    few: 'Izgubile bi se {n}\u00a0minute rada.',
    other: 'Izgubilo bi se {n}\u00a0minuta rada.',
  }),
  losesCredit: 'Kredit za ovu pjesmu bio bi izgubljen.',
  stop: 'Zaustavi',
  keepGoing: 'Nastavi',
} satisfies Translation<CancelQuestionMessages>)
