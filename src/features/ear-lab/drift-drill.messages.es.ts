// ============================================================
// Drift's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A tempo `sube`, `baja` or `se mantiene`, as on the bench.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DriftDrillMessages } from './drift-drill.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-drift-drill.es',
  {
    // ── On its "?" sheet ──
    measures: '{faculty} · tempo',
    description:
      'Once clics. Los cinco primeros mantienen el tempo; en los demás sube un poco, baja un poco o se mantiene. Di qué ha pasado. La deriva se reduce hasta el cambio de tempo más pequeño que aún notas. Ese número, en porcentaje, es tu lectura. En un tercio de las series el tempo se mantiene, así que decir siempre que sube o que baja no te llevará lejos.',

    // ── Before the first question ──
    prompt: 'Una serie de clics. ¿El tempo se mantiene, sube o baja?',

    // ── The answer is due ──
    question: '¿El tempo se ha mantenido, ha subido o ha bajado?',
    padsName: '¿El tempo se ha mantenido, ha subido o ha bajado?',
    pad: select({ steady: 'Igual', faster: 'Sube', slower: 'Baja' }),

    // ── The staircase's level ──
    caption: 'Deriva',

    // ── The verdict, said over the stage ──
    right: select({
      steady: 'Sí. Se ha mantenido.',
      faster: 'Sí. Ha subido un {percent}.',
      slower: 'Sí. Ha bajado un {percent}.',
    }),
    wrong: select({
      steady: 'Se ha mantenido. La deriva aumenta.',
      faster: 'Ha subido un {percent}. La deriva aumenta.',
      slower: 'Ha bajado un {percent}. La deriva aumenta.',
    }),
  } satisfies Translation<DriftDrillMessages>,
  { sameAsEnglish: ['measures'] },
)
