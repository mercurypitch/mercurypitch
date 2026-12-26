// ============================================================
// The More sheet's Community row, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MoreCommunityMessages } from './more-community.messages'

export const MESSAGES = registerCatalog('i18n:more-community.fr', {
  community: 'Communauté',
  idle: 'Ce que les autres ont partagé',
  melodies: plural({
    one: '{n} mélodie',
    many: '{n} de mélodies',
    other: '{n} mélodies',
  }),
  results: plural({
    one: '{n} résultat',
    many: '{n} de résultats',
    other: '{n} résultats',
  }),
  both: '{melodies}, {results}',
  nothing: 'Aucun partage pour l’instant',
} satisfies Translation<MoreCommunityMessages>)
