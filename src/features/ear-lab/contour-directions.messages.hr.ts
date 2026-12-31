// ============================================================
// Contour's three answers, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ContourDirectionsMessages } from './contour-directions.messages'

export const MESSAGES = registerCatalog('i18n:ear-contour-directions.hr', {
  name: select({ up: 'Gore', down: 'Dolje', same: 'Isto' }),
} satisfies Translation<ContourDirectionsMessages>)
