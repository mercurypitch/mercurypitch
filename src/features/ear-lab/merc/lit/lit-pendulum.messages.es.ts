// ============================================================
// The pendulum's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A bead is a `perla`, as on the chain (lit-chain.messages.es.ts).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitPendulumMessages } from './lit-pendulum.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-lit-pendulum.es',
  {
    // ── Drawn ──
    fiveSteady: 'cinco iguales',
    thenSix: 'y seis más',
    tempo: 'tempo',
    went: select({
      steady: 'Se mantiene',
      faster: 'Sube un {percent}',
      slower: 'Baja un {percent}',
    }),

    // ── The instrument's name, to a screen reader ──
    atRest: 'Un péndulo sobre once perlas, en reposo',
    click: 'Un péndulo sobre once perlas, clic {click} de 11',
    told: select({
      steady: 'Un péndulo sobre once perlas: el tempo se ha mantenido',
      faster:
        'Un péndulo sobre once perlas: el tempo ha subido un {number} por ciento',
      slower:
        'Un péndulo sobre once perlas: el tempo ha bajado un {number} por ciento',
    }),
  } satisfies Translation<LitPendulumMessages>,
  { sameAsEnglish: ['tempo'] },
)
