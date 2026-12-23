// ============================================================
// The Progress record's reading, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The app writes `{what}`, `{first}` and `{second}` with a capital, so each
// stands at the start of a sentence.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ProgressStatusMessages } from './progress-status.messages'

export const MESSAGES = registerCatalog('i18n:progress-status.es', {
  failed:
    'No se ha podido cargar Progreso. Tu práctica guardada no ha cambiado.',
  partial: '{what}. Se sigue mostrando el registro disponible.',
  partialTwo: '{first}. {second}. Se sigue mostrando el registro disponible.',
  partialUnnamed: 'No se han podido cargar algunos datos.',
} satisfies Translation<ProgressStatusMessages>)
