// ============================================================
// The Ng slides demo's tooltips, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides-demo.it', {
  // ── The tooltips, in the order they come ──
  jump: 'Saltare di nota in nota lascia dei vuoti.',
  break: 'Quando la “ng” si ferma, la luce si ferma.',
  lights: 'Passa scivolando su ogni nota e l’arco si illumina.',
  turn: 'Dalla nota in cima, torna giù.',
  score: 'Il punteggio è la parte del ponte che illumini.',
} satisfies Translation<NgSlidesDemoMessages>)
