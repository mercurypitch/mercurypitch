// ============================================================
// The noise settings, in Croatian (hr-HR): Tiho, Kod kuće, Bučno
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Each says how it is where the singer sings.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SensitivityNamesMessages } from './sensitivity-names.messages'

export const MESSAGES = registerCatalog('i18n:sensitivity-names.hr', {
  quiet: 'Tiho',
  home: 'Kod\u00a0kuće',
  noisy: 'Bučno',
  between: 'Između {a} i\u00a0{b}',
} satisfies Translation<SensitivityNamesMessages>)
