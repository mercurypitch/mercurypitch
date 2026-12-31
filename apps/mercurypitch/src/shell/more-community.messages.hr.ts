// ============================================================
// The More sheet's Community row, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MoreCommunityMessages } from './more-community.messages'

export const MESSAGES = registerCatalog('i18n:more-community.hr', {
  community: 'Zajednica',
  // "Drugi" for the other singers: the noun for a singer has a gender.
  idle: 'Što dijele drugi',
  melodies: plural({
    one: '{n}\u00a0melodija',
    few: '{n}\u00a0melodije',
    other: '{n}\u00a0melodija',
  }),
  results: plural({
    one: '{n}\u00a0rezultat',
    few: '{n}\u00a0rezultata',
    other: '{n}\u00a0rezultata',
  }),
  both: '{melodies}, {results}',
  nothing: 'Još ništa nije podijeljeno',
} satisfies Translation<MoreCommunityMessages>)
