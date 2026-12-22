// ============================================================
// Hairline, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { HairlineDrillMessages } from './hairline-drill.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-hairline-drill.es',
  {
    // ── On its "?" sheet ──
    measures: '{faculty} · cents',
    description:
      'Dos sonidos: elige el más agudo. La diferencia se reduce hasta la más pequeña que tu oído aún distingue. Ese número, en cents, es tu lectura. Baja a medida que mejoras, y siempre puede bajar un poco más.',

    // ── Before the first question ──
    prompt: 'Dos sonidos. ¿Cuál era más agudo?',

    // ── The answer is due ──
    question: '¿Qué sonido era más agudo, el primero o el segundo?',
    padsName: '¿Qué sonido era más agudo?',
    pad: select({ first: 'El primero', second: 'El segundo' }),

    // ── The staircase's level ──
    caption: 'Diferencia',

    // ── The verdict, said over the stage ──
    right: select({
      first: 'Sí. El primero era {gap} más agudo.',
      second: 'Sí. El segundo era {gap} más agudo.',
    }),
    wrong: select({
      first: 'El primero era {gap} más agudo. La diferencia aumenta.',
      second: 'El segundo era {gap} más agudo. La diferencia aumenta.',
    }),
  } satisfies Translation<HairlineDrillMessages>,
  { sameAsEnglish: ['measures'] },
)
