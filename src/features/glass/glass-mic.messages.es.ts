// ============================================================
// Break glass with your voice, the microphone, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlassMicMessages } from './glass-mic.messages'

export const MESSAGES = registerCatalog('i18n:glass-mic.es', {
  here: 'Tu voz se analiza aquí\u00a0mismo, en tu navegador.',
  quietWays:
    'Cierra otras apps que puedan estar usando el micrófono, comprueba en el navegador el permiso del micrófono y vuelve a probar.',
} satisfies Translation<GlassMicMessages>)
