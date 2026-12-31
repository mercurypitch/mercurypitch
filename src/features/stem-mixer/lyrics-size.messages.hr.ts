// ============================================================
// How large the lyrics are, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). Each
// agrees with `tekst`, which is what is small or large.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LyricsSizeMessages } from './lyrics-size.messages'

export const MESSAGES = registerCatalog('i18n:lyrics-size.hr', {
  name: select({ smaller: 'Mala', current: 'Srednja', bigger: 'Velika' }),
} satisfies Translation<LyricsSizeMessages>)
