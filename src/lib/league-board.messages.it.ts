// ============================================================
// The league board, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `Posto` is masculine, so the first is `1º` whoever holds it.

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, registerCatalog } from '@/lib/i18n/copy'
import type { LeagueBoardMessages } from './league-board.messages'

export const MESSAGES = registerCatalog('i18n:league-board.it', {
  mysteryRung: 'Lega misteriosa',
  place: ordinal({ many: '{n}º\u00a0posto', other: '{n}º\u00a0posto' }),
} satisfies Translation<LeagueBoardMessages>)
