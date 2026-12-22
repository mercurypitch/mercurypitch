// ============================================================
// Cadence, the progressions' drill, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CadenceDrillMessages } from './cadence-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-cadence-drill.es', {
  // ── On its "?" sheet ──
  measures: '{faculty} · progresión',
  description:
    'Una progresión rasgueada, cada vez en otra tonalidad: tres o cuatro acordes, de las ocho progresiones de la sala de guitarra. Di cuál es, en números romanos, en uno de los cuatro botones; los otros tres cambian en cada pregunta, así que nunca la delatan. Tras un fallo vuelve a sonar, más despacio. Se trata de oír la progresión, no los acordes: I-V-vi-IV es una forma antes que cuatro nombres.',

  // ── Before a run ──
  prompt: 'Una progresión a la guitarra. ¿Cuál era?',

  // ── The answer is due ──
  question: '¿Qué progresión era?',
} satisfies Translation<CadenceDrillMessages>)
