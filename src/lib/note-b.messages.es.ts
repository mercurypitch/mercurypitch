// ============================================================
// The line about the note B, in Spanish (es-ES)
// ============================================================
//
// Never drawn: Spanish does not call the note H (note-b.ts). It is here
// because a build that offers a language carries every surface in it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NoteBMessages } from './note-b.messages'

export const MESSAGES = registerCatalog('i18n:note-b.es', {
  line: 'Aquí las notas llevan su nombre inglés: B es la H alemana, y B♭, la B alemana.',
} satisfies Translation<NoteBMessages>)
