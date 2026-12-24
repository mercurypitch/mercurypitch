// ============================================================
// The More sheet's Community row, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MoreCommunityMessages } from './more-community.messages'

export const MESSAGES = registerCatalog(
  'i18n:more-community.de',
  {
    community: 'Community',
    idle: 'Was andere geteilt haben',
    melodies: plural({ one: '{n} Melodie', other: '{n} Melodien' }),
    results: plural({ one: '{n} Ergebnis', other: '{n} Ergebnisse' }),
    both: '{melodies}, {results}',
    nothing: 'Noch nichts geteilt',
  } satisfies Translation<MoreCommunityMessages>,
  { sameAsEnglish: ['community'] },
)
