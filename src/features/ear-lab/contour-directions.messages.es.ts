// ============================================================
// Contour's three answers, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The three words Drift has on its pads too, for a tempo: `Sube`, `Baja`,
// `Igual`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ContourDirectionsMessages } from './contour-directions.messages'

export const MESSAGES = registerCatalog('i18n:ear-contour-directions.es', {
  name: select({ up: 'Sube', down: 'Baja', same: 'Igual' }),
} satisfies Translation<ContourDirectionsMessages>)
