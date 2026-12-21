// ============================================================
// The Leap demo's tooltips, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// "I" is Merc, and his ledge `mi cornisa`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LeapDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:leap-demo.es', {
  call: 'Primero canto mi nota, en mi cornisa.',
  leap: 'Repite mi nota y luego salta hasta la franja de luz.',
  short:
    'El salto se queda corto y el farol no se enciende. Escucha: mi nota y luego el salto.',
  lands:
    'La nota se mantiene en la luz: salto logrado, y el farol se enciende.',
} satisfies Translation<LeapDemoMessages>)
