// ============================================================
// Merc in the corner of the page, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Merc's name takes no ending, so he is the subject of both lines and a
// pronoun after the verb.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MascotDockMessages } from './mascot-dock.messages'

export const MESSAGES = registerCatalog('i18n:mascot-dock.hr', {
  move: 'Merc: povuci ga na drugo mjesto ili ga tipkom Enter pomakni u sljedeći kut',
  drag: 'Merc ide kamo ga povučeš',
} satisfies Translation<MascotDockMessages>)
