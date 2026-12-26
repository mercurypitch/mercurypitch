// ============================================================
// The league board, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// `Place` is feminine, so the first is `1re` whoever holds it.

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, registerCatalog } from '@/lib/i18n/copy'
import type { LeagueBoardMessages } from './league-board.messages'

export const MESSAGES = registerCatalog('i18n:league-board.fr', {
  mysteryRung: 'Ligue mystère',
  place: ordinal({ one: '{n}re\u00a0place', other: '{n}e\u00a0place' }),
} satisfies Translation<LeagueBoardMessages>)
