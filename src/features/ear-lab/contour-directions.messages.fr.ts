// ============================================================
// Contour's three answers, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ContourDirectionsMessages } from './contour-directions.messages'

export const MESSAGES = registerCatalog('i18n:ear-contour-directions.fr', {
  name: select({ up: 'Haut', down: 'Bas', same: 'Pareil' }),
} satisfies Translation<ContourDirectionsMessages>)
