// ============================================================
// The More sheet's Community row, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// On a phone 320 px wide a line takes a second row, and a no-break space
// before the last word keeps that word from standing there alone.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MoreCommunityMessages } from './more-community.messages'

export const MESSAGES = registerCatalog(
  'i18n:more-community.it',
  {
    community: 'Community',
    idle: 'Quello che gli altri hanno\u00a0condiviso',
    melodies: plural({
      one: '{n}\u00a0melodia',
      many: '{n}\u00a0di melodie',
      other: '{n}\u00a0melodie',
    }),
    results: plural({
      one: '{n}\u00a0risultato',
      many: '{n}\u00a0di risultati',
      other: '{n}\u00a0risultati',
    }),
    both: '{melodies}, {results}',
    nothing: 'Nessuno ha ancora condiviso\u00a0niente',
  } satisfies Translation<MoreCommunityMessages>,
  { sameAsEnglish: ['community'] },
)
