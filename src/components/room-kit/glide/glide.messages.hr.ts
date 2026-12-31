// ============================================================
// The glide rooms' shared words, in Croatian (hr-HR): the best, and a
// stop's line
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlideMessages } from './glide.messages'

export const MESSAGES = registerCatalog('i18n:glide.hr', {
  newBest: 'Novi rekord',
  bestPct: 'Rekord: {best}\u00a0%',
  // A noun and a colon: `{pct} % svijetli` would need a verb for each number.
  litLine: 'Svjetlo:\u00a0{pct}\u00a0%',
} satisfies Translation<GlideMessages>)
