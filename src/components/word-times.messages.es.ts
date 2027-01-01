// ============================================================
// The switch for word times on the Karaoke stage, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WordTimesMessages } from './word-times.messages'

export const MESSAGES = registerCatalog('i18n:word-times.es', {
  followVocals: 'La letra sigue la voz original',
} satisfies Translation<WordTimesMessages>)
