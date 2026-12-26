// ============================================================
// The noise settings, in Italian (it-IT): Silenzioso, A casa, Rumoroso
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SensitivityNamesMessages } from './sensitivity-names.messages'

export const MESSAGES = registerCatalog('i18n:sensitivity-names.it', {
  quiet: 'Silenzioso',
  home: 'A\u00a0casa',
  noisy: 'Rumoroso',
  between: 'Tra {a} e {b}',
} satisfies Translation<SensitivityNamesMessages>)
