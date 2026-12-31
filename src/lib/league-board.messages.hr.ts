// ============================================================
// The league board, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, registerCatalog } from '@/lib/i18n/copy'
import type { LeagueBoardMessages } from './league-board.messages'

export const MESSAGES = registerCatalog('i18n:league-board.hr', {
  mysteryRung: 'Skrivena liga',
  // The place brings its noun, so nobody gets a gender: "4. mjesto od 23".
  place: ordinal({ other: '{n}.\u00a0mjesto' }),
} satisfies Translation<LeagueBoardMessages>)
