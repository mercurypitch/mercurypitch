// ============================================================
// Merc in the corner of the page, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MascotDockMessages } from './mascot-dock.messages'

export const MESSAGES = registerCatalog('i18n:mascot-dock.it', {
  move: 'Merc: trascinalo per spostarlo, o usa il tasto Invio per metterlo nell’angolo successivo',
  drag: 'Trascina Merc dove vuoi',
} satisfies Translation<MascotDockMessages>)
