// ============================================================
// Why an imported song was not kept, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). Each
// follows a colon ("Nicht importiert: …", midi-picker-status.messages.de.ts),
// and opens with a capital, as a whole sentence does there.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PianoProjectImportMessages } from './piano-project-import.messages'

export const MESSAGES = registerCatalog('i18n:piano-project-import.de', {
  invalid:
    'Das importierte Klavierprojekt ist ungültig und wurde nicht gespeichert.',
  noRoom:
    'Das Klavierprojekt wurde nicht gespeichert, weil der Speicher voll ist.',
  notSaved:
    'Das Klavierprojekt konnte auf diesem Gerät nicht gespeichert werden.',
} satisfies Translation<PianoProjectImportMessages>)
