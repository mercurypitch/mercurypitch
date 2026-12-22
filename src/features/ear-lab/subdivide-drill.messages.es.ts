// ============================================================
// Subdivide's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SubdivideDrillMessages } from './subdivide-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-subdivide-drill.es', {
  // ── On its "?" sheet ──
  measures: '{faculty} · compás',
  description:
    'La batería toca dos compases con el bombo en el uno: tres, cuatro, cinco, seis o siete por compás. Di qué compás es entre cuatro respuestas; las otras tres cambian en cada pregunta. Cuenta desde el bombo y siente dónde vuelve a caer: el 6/8 se mece en dos grupos de tres, el 7/8 cojea y el 5/4 se inclina. Tras un fallo, los compases vuelven a sonar, más despacio.',

  // ── Before the first question ──
  prompt: 'Dos compases a la batería. ¿Qué compás es?',

  // ── The answer is due ──
  question: '¿Qué compás es?',
} satisfies Translation<SubdivideDrillMessages>)
