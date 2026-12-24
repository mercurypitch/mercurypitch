// ============================================================
// Contour, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// Alone and in a sentence the same answer is `gleich hoch`: `gleich` by itself
// also means "in a moment". On its pad it has the other two beside it, and is
// `Gleich` (contour-directions.messages.de.ts).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ContourDrillMessages } from './contour-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-contour-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · Richtung',
  description:
    'Zwei schnelle Töne: höher, tiefer oder gleich hoch? Das ist leicht, bis die Abstände schrumpfen: Bei den schwersten Fragen sind es Vierteltöne und weniger. Um dort noch die Richtung zu hören, musst du die beiden Töne überhaupt erst unterscheiden.',

  // ── Before a run ──
  prompt: 'Zwei schnelle Töne. Wohin ging der zweite?',

  // ── The answer is due ──
  question: 'Wohin ging der zweite Ton?',

  // ── The answer, in the verdict and after it ──
  alone: select({ up: 'Höher', down: 'Tiefer', same: 'Gleich hoch' }),
  inLine: select({ up: 'höher', down: 'tiefer', same: 'gleich hoch' }),

  // ── After a miss ──
  compareAnswer: select({ up: 'höher', down: 'tiefer', same: 'gleich hoch' }),
  comparePick: select({ up: 'höher', down: 'tiefer', same: 'gleich hoch' }),
} satisfies Translation<ContourDrillMessages>)
