// ============================================================
// The glide rooms' shared words, in French (fr-FR): the best, a stop's line
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlideMessages } from './glide.messages'

export const MESSAGES = registerCatalog('i18n:glide.fr', {
  newBest: 'Nouveau record',
  bestPct: 'Record\u00a0: {best}\u00a0%',
  // One piece: the path holds one row, and `100 % de lumière` reaches 0.7 px
  // into its margin, where nothing cuts it.
  litLine: '{pct}\u00a0%\u00a0de\u00a0lumière',
} satisfies Translation<GlideMessages>)
