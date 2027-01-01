// ============================================================
// Merc in the corner of the page, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MascotDockMessages } from './mascot-dock.messages'

export const MESSAGES = registerCatalog('i18n:mascot-dock.de', {
  move: 'Merc: zum Verschieben ziehen oder mit der Eingabetaste in die nächste Ecke setzen',
  drag: 'Zieh Merc, wohin du willst',
} satisfies Translation<MascotDockMessages>)
