// ============================================================
// What a drill of the Ear Lab says of a refused microphone, in Spanish
// (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarMicRefusedMessages } from './mic-refused.messages'

export const MESSAGES = registerCatalog('i18n:ear-mic-refused.es', {
  refused:
    'El micrófono está desactivado para Mercury Pitch, así que no ha empezado nada. Actívalo en Ajustes y empieza otra vez, o responde en pantalla.',
} satisfies Translation<EarMicRefusedMessages>)
