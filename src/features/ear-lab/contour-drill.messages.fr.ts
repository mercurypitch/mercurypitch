// ============================================================
// Contour, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ContourDrillMessages } from './contour-drill.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-contour-drill.fr',
  {
    // ── On its "?" sheet ──
    measures: '{faculty} · direction',
    description:
      'Deux sons rapides\u00a0: ça monte, ça descend ou c’est pareil\u00a0? C’est facile jusqu’à ce que les écarts se réduisent\u00a0: au plus haut niveau, ils font un quart de ton ou moins, et suivre la direction, c’est déjà distinguer deux sons presque identiques.',

    // ── Before a run ──
    prompt: 'Deux sons rapides. Le second va dans quel\u00a0sens\u00a0?',

    // ── The answer is due ──
    question: 'Ça allait dans quel\u00a0sens\u00a0?',

    // ── The answer, in the verdict and after it ──
    alone: select({ up: 'Haut', down: 'Bas', same: 'Pareil' }),
    inLine: select({
      up: 'une montée',
      down: 'une descente',
      same: 'une note répétée',
    }),

    // ── After a miss ──
    compareAnswer: select({
      up: 'la montée',
      down: 'la descente',
      same: 'la note répétée',
    }),
    comparePick: select({
      up: 'une montée',
      down: 'une descente',
      same: 'une note répétée',
    }),
  } satisfies Translation<ContourDrillMessages>,
  { sameAsEnglish: ['measures'] },
)
