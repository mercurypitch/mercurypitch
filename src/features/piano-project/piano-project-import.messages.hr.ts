// ============================================================
// Why an imported song was not kept, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). Each
// goes on after a colon, `Datoteka nije uvezena: …`, so it begins with a small
// letter. What the English calls a Piano project is, to the player, the song
// they brought: `pjesma`, as on the bar above it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PianoProjectImportMessages } from './piano-project-import.messages'

export const MESSAGES = registerCatalog('i18n:piano-project-import.hr', {
  invalid: 'pjesma nije prošla provjeru, pa nije\u00a0spremljena.',
  noRoom: 'pjesma nije spremljena jer na uređaju više nema\u00a0prostora.',
  notSaved: 'pjesma nije spremljena na ovaj\u00a0uređaj.',
} satisfies Translation<PianoProjectImportMessages>)
