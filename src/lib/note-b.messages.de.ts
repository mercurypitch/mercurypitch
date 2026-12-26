// ============================================================
// The line about the app's note names, in German (de)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 11, answer 1). No line ends on a note's letter.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NoteBMessages } from './note-b.messages'

export const MESSAGES = registerCatalog('i18n:note-b.de', {
  line: 'Hier heißen die Töne wie im Englischen: B\u00a0ist das deutsche H, B♭\u00a0das deutsche\u00a0B.',
} satisfies Translation<NoteBMessages>)
