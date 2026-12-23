// ============================================================
// The Ng slides demo's tooltips, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides-demo.de', {
  jump: 'Wer von Ton zu Ton springt, lässt Lücken.',
  break: 'Wo das Summen abbricht, endet das Licht.',
  lights: 'Gleite durch jeden Ton, dann leuchtet der Bogen.',
  turn: 'Kehr beim höchsten Ton um.',
  score: 'Dein Ergebnis ist der Teil der Brücke, den du zum Leuchten bringst.',
} satisfies Translation<NgSlidesDemoMessages>)
