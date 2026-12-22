// ============================================================
// A sync session's notices, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A reason is a sentence with its own capital, so a full stop comes before it
// where the English has a colon.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SyncSessionMessages } from './sync-session.messages'

export const MESSAGES = registerCatalog('i18n:sync-session.es', {
  reconnected: 'Vuelve a haber conexión con {device}.',
  peerLeft: 'El otro dispositivo ha salido de la sesión de sincronización.',
  sent: '«{title}» ya está en el otro dispositivo.',
  received: 'Ha llegado «{title}». Está en tu biblioteca.',
  notSent: '«{title}» no ha llegado al otro dispositivo. {why}',
  notReceived: '«{title}» no ha llegado bien. {why}',
  untitled: 'Canción sin título',
} satisfies Translation<SyncSessionMessages>)
