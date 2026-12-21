// ============================================================
// The Ng slides demo's tooltips, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides-demo.es', {
  jump: 'Saltar de nota en nota deja huecos.',
  break: 'Cuando el sonido se corta, la luz también.',
  lights: 'Desliza la voz por todas las notas y se ilumina.',
  turn: 'Da la vuelta en la nota más aguda.',
  score: 'Tu puntuación es la parte del puente que iluminas.',
} satisfies Translation<NgSlidesDemoMessages>)
