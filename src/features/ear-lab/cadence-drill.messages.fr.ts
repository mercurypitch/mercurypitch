// ============================================================
// Cadence, the progressions' drill, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CadenceDrillMessages } from './cadence-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-cadence-drill.fr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · suite d’accords',
  description:
    'Tu entends à la guitare une suite de trois ou quatre accords, choisie parmi huit, dans une tonalité qui change à chaque fois. Nomme la suite en chiffres romains, sur une des quatre touches\u00a0; les trois autres changent à chaque question, donc les touches ne trahissent jamais la réponse. Si tu réponds à côté, tu réentends la suite, plus lentement. Il s’agit d’entendre la progression, pas les accords\u00a0: I-V-vi-IV est une forme avant d’être quatre noms.',

  // ── Before a run ──
  prompt: 'Une suite d’accords à la guitare. C’était laquelle\u00a0?',

  // ── The answer is due ──
  question: 'C’était quelle suite d’accords\u00a0?',
} satisfies Translation<CadenceDrillMessages>)
