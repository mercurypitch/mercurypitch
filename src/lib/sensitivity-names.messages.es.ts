// ============================================================
// The noise settings, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// The same three names stand in the sentences of mic-feedback.messages.es.ts.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SensitivityNamesMessages } from './sensitivity-names.messages'

export const MESSAGES = registerCatalog('i18n:sensitivity-names.es', {
  quiet: 'Silencioso',
  home: 'En casa',
  noisy: 'Ruidoso',
  between: 'Entre {a} y {b}',
} satisfies Translation<SensitivityNamesMessages>)
