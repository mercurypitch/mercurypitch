// ============================================================
// What the app's note letters mean, in French (fr-FR)
// ============================================================
//
// A French singer learned do ré mi, so the line gives all seven, the app's
// letter first (docs/i18n/glossary-fr.md, sections 5 and 11). The no-break
// spaces keep each pair on one line.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NoteBMessages } from './note-b.messages'

export const MESSAGES = registerCatalog('i18n:note-b.fr', {
  line: 'Ici, les notes s’écrivent en lettres\u00a0: C\u00a0=\u00a0do, D\u00a0=\u00a0ré, E\u00a0=\u00a0mi, F\u00a0=\u00a0fa, G\u00a0=\u00a0sol, A\u00a0=\u00a0la, B\u00a0=\u00a0si.',
} satisfies Translation<NoteBMessages>)
