// ============================================================
// The noise settings, in French (fr-FR): Quiet, Home, Noisy
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SensitivityNamesMessages } from './sensitivity-names.messages'

export const MESSAGES = registerCatalog('i18n:sensitivity-names.fr', {
  quiet: 'Silencieux',
  home: 'Chez\u00a0toi',
  noisy: 'Bruyant',
  between: 'Entre {a} et {b}',
} satisfies Translation<SensitivityNamesMessages>)
