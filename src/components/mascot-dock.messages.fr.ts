// ============================================================
// Merc in the corner of the page, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MascotDockMessages } from './mascot-dock.messages'

export const MESSAGES = registerCatalog('i18n:mascot-dock.fr', {
  move: 'Merc\u00a0: fais-le glisser pour le déplacer, ou appuie sur Entrée pour le mettre dans le coin suivant',
  drag: 'Fais glisser Merc où tu veux',
} satisfies Translation<MascotDockMessages>)
