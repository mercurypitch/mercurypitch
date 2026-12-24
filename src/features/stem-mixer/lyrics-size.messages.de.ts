// ============================================================
// How large the lyrics are, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). Each
// stands alone on its button and after "Textgröße:", so none has an ending.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LyricsSizeMessages } from './lyrics-size.messages'

export const MESSAGES = registerCatalog('i18n:lyrics-size.de', {
  name: select({ smaller: 'Klein', current: 'Mittel', bigger: 'Groß' }),
} satisfies Translation<LyricsSizeMessages>)
