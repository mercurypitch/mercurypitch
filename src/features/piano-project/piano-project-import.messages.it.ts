// ============================================================
// Why an imported song was not kept, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). Each
// sentence follows a colon, so none has one of its own.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PianoProjectImportMessages } from './piano-project-import.messages'

export const MESSAGES = registerCatalog('i18n:piano-project-import.it', {
  invalid:
    'Il progetto Piano importato non è valido e non è stato\u00a0salvato.',
  noRoom:
    'Il progetto Piano non è stato salvato perché sul dispositivo non c’è più\u00a0spazio.',
  notSaved:
    'Non è stato possibile salvare il progetto Piano su questo\u00a0dispositivo.',
} satisfies Translation<PianoProjectImportMessages>)
