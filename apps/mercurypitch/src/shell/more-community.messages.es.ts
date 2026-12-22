// ============================================================
// The More sheet's Community row, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MoreCommunityMessages } from './more-community.messages'

export const MESSAGES = registerCatalog('i18n:more-community.es', {
  community: 'Comunidad',
  idle: 'Lo que comparten otros cantantes',
  melodies: plural({
    one: '{n} melodía',
    many: '{n} de melodías',
    other: '{n} melodías',
  }),
  results: plural({
    one: '{n} resultado',
    many: '{n} de resultados',
    other: '{n} resultados',
  }),
  both: '{melodies}, {results}',
  nothing: 'Aún no hay nada compartido',
} satisfies Translation<MoreCommunityMessages>)
