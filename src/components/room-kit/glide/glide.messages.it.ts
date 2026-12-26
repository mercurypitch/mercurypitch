// ============================================================
// The glide rooms' shared words, in Italian (it-IT): the best, and a
// stop's line
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlideMessages } from './glide.messages'

export const MESSAGES = registerCatalog('i18n:glide.it', {
  newBest: 'Nuovo record',
  bestPct: 'Record: {best}%',
  // One piece: the path holds one row under a stop's name.
  litLine: 'Luce:\u00a0{pct}%',
} satisfies Translation<GlideMessages>)
