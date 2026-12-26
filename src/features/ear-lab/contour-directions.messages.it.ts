// ============================================================
// Contour's three answers, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `Sali` and `Scendi` would be orders.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ContourDirectionsMessages } from './contour-directions.messages'

export const MESSAGES = registerCatalog('i18n:ear-contour-directions.it', {
  name: select({ up: 'Su', down: 'Giù', same: 'Uguale' }),
} satisfies Translation<ContourDirectionsMessages>)
