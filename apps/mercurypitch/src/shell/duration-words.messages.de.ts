// ============================================================
// Duration words, in German (de-DE): the time left until something
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Each is read after `in`, which takes the dative: "Endet in 3 Tagen".

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { DurationMessages } from './duration-words.messages'

export const MESSAGES = registerCatalog('i18n:duration-words.de', {
  days: plural({ one: '{n} Tag', other: '{n} Tagen' }),
  aDay: 'einem Tag',
  hours: plural({ one: '{n} Stunde', other: '{n} Stunden' }),
  anHour: 'einer Stunde',
  underAnHour: 'weniger als einer Stunde',
} satisfies Translation<DurationMessages>)
