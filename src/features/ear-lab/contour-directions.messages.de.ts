// ============================================================
// Contour's three answers, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ContourDirectionsMessages } from './contour-directions.messages'

export const MESSAGES = registerCatalog('i18n:ear-contour-directions.de', {
  name: select({ up: 'Höher', down: 'Tiefer', same: 'Gleich' }),
} satisfies Translation<ContourDirectionsMessages>)
