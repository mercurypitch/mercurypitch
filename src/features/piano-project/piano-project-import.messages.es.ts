// ============================================================
// Why an imported song was not kept, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Each ends the status line, after `No se ha importado: Error:`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PianoProjectImportMessages } from './piano-project-import.messages'

export const MESSAGES = registerCatalog('i18n:piano-project-import.es', {
  invalid: 'El proyecto de piano importado no es válido y no se ha guardado.',
  noRoom:
    'No se ha guardado el proyecto de piano: no queda espacio en el dispositivo.',
  notSaved: 'No se ha podido guardar el proyecto de piano en este dispositivo.',
} satisfies Translation<PianoProjectImportMessages>)
