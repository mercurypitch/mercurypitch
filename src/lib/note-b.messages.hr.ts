// ============================================================
// What the app's note names mean, in Croatian (hr-HR)
// ============================================================
//
// Croatian calls B "H" and B flat "B", as German does: the line names the
// two. Its words are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NoteBMessages } from './note-b.messages'

export const MESSAGES = registerCatalog('i18n:note-b.hr', {
  line: 'Ovdje su imena tonova engleska: B\u00a0je hrvatski\u00a0H, a\u00a0B♭ hrvatski\u00a0B.',
} satisfies Translation<NoteBMessages>)
