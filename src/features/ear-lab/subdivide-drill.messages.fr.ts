// ============================================================
// Subdivide's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SubdivideDrillMessages } from './subdivide-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-subdivide-drill.fr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · métrique',
  description:
    'La batterie joue deux mesures, avec le kick sur le premier temps\u00a0: on compte jusqu’à trois, quatre, cinq, six ou sept dans chacune. Nomme la métrique sur une des quatre touches\u00a0; les trois autres changent à chaque question. Compte à partir du kick et sens où il retombe\u00a0: le 6/8 se balance en deux fois trois, le 7/8 boite, le 5/4 penche. Si tu réponds à côté, tu réentends les mesures, plus lentement.',

  // ── Before the first question ──
  prompt: 'Deux mesures à la batterie. Quelle métrique\u00a0?',

  // ── The answer is due ──
  question: 'C’est quelle métrique\u00a0?',
} satisfies Translation<SubdivideDrillMessages>)
