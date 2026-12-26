// ============================================================
// Why an imported song was not kept, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). Each
// sentence follows a colon, so none has one of its own.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PianoProjectImportMessages } from './piano-project-import.messages'

export const MESSAGES = registerCatalog('i18n:piano-project-import.fr', {
  invalid:
    'Le projet Piano importé n’est pas valide et n’a pas été\u00a0gardé.',
  noRoom:
    'Le projet Piano n’a pas été gardé, car le stockage de l’appareil est\u00a0plein.',
  notSaved: 'Le projet Piano n’a pas pu être gardé sur cet\u00a0appareil.',
} satisfies Translation<PianoProjectImportMessages>)
