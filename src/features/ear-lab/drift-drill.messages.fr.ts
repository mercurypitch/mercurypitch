// ============================================================
// Drift's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DriftDrillMessages } from './drift-drill.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-drift-drill.fr',
  {
    // ── On its "?" sheet ──
    measures: '{faculty} · tempo',
    description:
      'Onze clics. Les cinq premiers gardent le même tempo\u00a0; ensuite, il accélère un peu, ralentit un peu ou reste stable. Dis ce qu’il fait. La dérive se réduit jusqu’au plus petit changement de tempo que tu remarques encore. Ce nombre, en pourcentage, est ton résultat. Une fois sur trois, le tempo reste stable\u00a0: parier sur un sens ne te mènera pas loin.',

    // ── Before the first question ──
    prompt:
      'Une série de clics. Le tempo reste stable, accélère ou ralentit\u00a0?',

    // ── The answer is due ──
    question: 'Le tempo reste stable, accélère ou ralentit\u00a0?',
    padsName: 'Le tempo reste stable, accélère ou ralentit\u00a0?',
    pad: select({ steady: 'Stable', faster: 'Accélère', slower: 'Ralentit' }),

    // ── The staircase's level ──
    caption: 'Dérive',

    // ── The verdict, said over the stage ──
    right: select({
      steady: 'Oui. Il est resté stable.',
      faster: 'Oui. Il a accéléré de {percent}.',
      slower: 'Oui. Il a ralenti de {percent}.',
    }),
    wrong: select({
      steady: 'Il est resté stable. La dérive\u00a0augmente.',
      faster: 'Il a accéléré de {percent}. La dérive\u00a0augmente.',
      slower: 'Il a ralenti de {percent}. La dérive\u00a0augmente.',
    }),
  } satisfies Translation<DriftDrillMessages>,
  { sameAsEnglish: ['measures'] },
)
