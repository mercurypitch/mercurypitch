// ============================================================
// The league board, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A place needs no ordinal: "Platz 4 von 23 diese Woche, 120 Punkte".

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, registerCatalog } from '@/lib/i18n/copy'
import type { LeagueBoardMessages } from './league-board.messages'

export const MESSAGES = registerCatalog('i18n:league-board.de', {
  mysteryRung: 'Geheimnisvolle Liga',
  place: ordinal({ other: 'Platz {n}' }),
} satisfies Translation<LeagueBoardMessages>)
