// ============================================================
// Around a take: get ready, and what to sing, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.9). Each cue says what the task's own title says.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TakeCuesMessages } from './take-cues.messages'

export const MESSAGES = registerCatalog('i18n:take-cues.es', {
  ready: 'Prepárate…',
  yourTurn: select({
    'glide-up': 'Tu turno. De grave a agudo.',
    'glide-down': 'Tu turno. De agudo a grave.',
    hold: 'Tu turno. Mantén la nota.',
    match: 'Tu turno. Repite la nota.',
    free: 'Tu turno. Lo que quieras.',
  }),
  demoListen: 'Escucha…',
  listen: 'escucha…',
  level: 'Nivel de entrada del micrófono',
} satisfies Translation<TakeCuesMessages>)
