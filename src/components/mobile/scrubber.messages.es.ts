// ============================================================
// The playback slider's name, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ScrubberMessages } from './scrubber.messages'

export const MESSAGES = registerCatalog('i18n:scrubber.es', {
  position: 'Punto de la reproducción',
} satisfies Translation<ScrubberMessages>)
