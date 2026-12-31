// ============================================================
// Drift, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The three pads and the question over them say the same verbs.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DriftDrillMessages } from './drift-drill.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-drift-drill.hr',
  {
    // ── On its "?" sheet ──
    measures: '{faculty} · tempo',
    description:
      'Jedanaest klikova. Prvih pet drži tempo; ostali lagano ubrzavaju, lagano usporavaju ili ga drže do\u00a0kraja. Odaberi što se događa. Promjena tempa smanjuje se do najmanje koju još čuješ. To je tvoje očitanje, u postocima. U trećini nizova tempo se drži do kraja, pa se samo pogađanjem smjera ne stiže\u00a0daleko.',

    // ── Before the first question ──
    prompt: 'Niz klikova. Drži li se tempo, ubrzava ili usporava?',

    // ── The answer is due ──
    question: 'Drži li se tempo, ubrzava ili usporava?',
    padsName: 'Drži li se tempo, ubrzava ili usporava?',
    pad: select({ steady: 'Drži se', faster: 'Brže', slower: 'Sporije' }),

    // ── The staircase's level ──
    caption: 'Promjena tempa',

    // ── The verdict, said over the stage ──
    right: select({
      steady: 'Točno. Tempo se držao.',
      faster: 'Točno. Tempo se ubrzao: +{percent}.',
      slower: 'Točno. Tempo se usporio: −{percent}.',
    }),
    wrong: select({
      steady: 'Tempo se držao.',
      faster: 'Tempo se ubrzao: +{percent}.',
      slower: 'Tempo se usporio: −{percent}.',
    }),
    widens: 'Promjena raste.',
  } satisfies Translation<DriftDrillMessages>,
  { sameAsEnglish: ['measures'] },
)
