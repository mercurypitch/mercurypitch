// ============================================================
// The Lip roll demo's tooltips, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LipRollDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll-demo.es', {
  short: 'Si no llegas, la cima se queda a oscuras.',
  break: 'Cuando el sonido se corta, la luz también.',
  ride: 'Sigue la ola hasta arriba y vuelve a bajar.',
  turn: 'Da la vuelta en la cima.',
  score: 'Tu puntuación es la parte de la bahía que iluminas.',
} satisfies Translation<LipRollDemoMessages>)
