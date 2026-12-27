// ============================================================
// How large the lyrics are, in Italian (it-IT): three sizes
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Each is said of `il testo`, so it is masculine.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LyricsSizeMessages } from './lyrics-size.messages'

export const MESSAGES = registerCatalog('i18n:lyrics-size.it', {
  name: select({ smaller: 'Piccolo', current: 'Medio', bigger: 'Grande' }),
} satisfies Translation<LyricsSizeMessages>)
