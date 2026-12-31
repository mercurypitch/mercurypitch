// ============================================================
// Duration words, in Croatian (hr-HR): the time left until something
// ============================================================
//
// Read after "za", which takes the accusative: "za 21 dan", "za 3 dana",
// "za sat vremena", "za manje od sat vremena". The words are the glossary's
// (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { DurationMessages } from './duration-words.messages'

export const MESSAGES = registerCatalog('i18n:duration-words.hr', {
  days: plural({
    one: '{n}\u00a0dan',
    few: '{n}\u00a0dana',
    other: '{n}\u00a0dana',
  }),
  aDay: 'jedan dan',
  hours: plural({
    one: '{n}\u00a0sat',
    few: '{n}\u00a0sata',
    other: '{n}\u00a0sati',
  }),
  anHour: 'sat vremena',
  underAnHour: 'manje od sat vremena',
} satisfies Translation<DurationMessages>)
