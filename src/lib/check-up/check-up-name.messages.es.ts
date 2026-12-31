// ============================================================
// The weekly Check-up by name, in Spanish (es-ES)
// ============================================================
//
// `Repaso` is what one gives a song or a lesson. `Revisión`, `control` and
// `chequeo` are a doctor's (docs/i18n/glossary-es.md, section 4.9).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CheckUpNameMessages } from './check-up-name.messages'

export const MESSAGES = registerCatalog('i18n:check-up-name.es', {
  weekly: 'Repaso semanal',
} satisfies Translation<CheckUpNameMessages>)
