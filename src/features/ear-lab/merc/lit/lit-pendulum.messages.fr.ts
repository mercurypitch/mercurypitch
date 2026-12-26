// ============================================================
// The pendulum's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A bead is a `perle`, as on the chain (lit-chain.messages.fr.ts). The two
// brackets count clicks: `cinq clics réguliers`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitPendulumMessages } from './lit-pendulum.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-lit-pendulum.fr',
  {
    // ── Drawn ──
    fiveSteady: 'cinq clics réguliers',
    thenSix: 'puis six autres',
    tempo: 'tempo',
    went: select({
      steady: 'Stable',
      faster: '{percent} plus vite',
      slower: '{percent} plus lentement',
    }),

    // ── The instrument's name, to a screen reader ──
    atRest: 'Un pendule au-dessus de onze perles, immobile',
    click: 'Un pendule au-dessus de onze perles, clic {click} sur 11',
    told: select({
      steady:
        'Un pendule au-dessus de onze perles\u00a0: le tempo est resté stable',
      faster:
        'Un pendule au-dessus de onze perles\u00a0: le tempo a accéléré de {number} pour cent',
      slower:
        'Un pendule au-dessus de onze perles\u00a0: le tempo a ralenti de {number} pour cent',
    }),
  } satisfies Translation<LitPendulumMessages>,
  { sameAsEnglish: ['tempo'] },
)
