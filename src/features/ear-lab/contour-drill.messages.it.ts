// ============================================================
// Contour, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// The pads say `Su` and `Giù`. Everywhere else a way has its noun:
// `Era una salita`, `hai sentito una discesa`, and after `Sì.` too, where
// `Sì. Su.` could not be read aloud.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ContourDrillMessages } from './contour-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-contour-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · direzione',
  description:
    'Due suoni brevi: il secondo sale, scende o è uguale? È facile finché le distanze non si riducono: nelle domande più difficili sono di un quarto di tono o meno, e lì sentire la direzione vuol dire già distinguere due suoni quasi\u00a0uguali.',

  // ── Before a run ──
  prompt: 'Due suoni brevi. In che direzione va il secondo?',

  // ── The answer is due ──
  question: 'In che direzione è andato?',

  // ── The answer, in the verdict and after it ──
  // `Una nota ripetuta` is wider than the pen's line has room for.
  alone: select({ up: 'Una salita', down: 'Una discesa', same: 'Uguale' }),
  inLine: select({
    up: 'una salita',
    down: 'una discesa',
    same: 'una nota ripetuta',
  }),

  // ── After a miss ──
  compareAnswer: select({
    up: 'la salita',
    down: 'la discesa',
    same: 'la nota ripetuta',
  }),
  comparePick: select({
    up: 'una salita',
    down: 'una discesa',
    same: 'una nota ripetuta',
  }),
} satisfies Translation<ContourDrillMessages>)
