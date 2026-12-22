// ============================================================
// The league board, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A place stands for `puesto`, so it is always masculine: "4.º de 23".

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, registerCatalog } from '@/lib/i18n/copy'
import type { LeagueBoardMessages } from './league-board.messages'

export const MESSAGES = registerCatalog('i18n:league-board.es', {
  mysteryRung: 'Liga misteriosa',
  place: ordinal({ other: '{n}.º' }),
} satisfies Translation<LeagueBoardMessages>)
