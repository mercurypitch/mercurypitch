// ============================================================
// The melody library's list, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MelodyLibraryMessages } from './melody-library.messages'

export const MESSAGES = registerCatalog('i18n:melody-library.es', {
  empty: 'No se ha encontrado nada.',
} satisfies Translation<MelodyLibraryMessages>)
