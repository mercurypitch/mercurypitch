// ============================================================
// The pendulum of Drift, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitPendulumMessages } from './lit-pendulum.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-lit-pendulum.hr',
  {
    // ── Drawn, all of it in lower case but the verdict ──
    fiveSteady: 'pet ravnomjernih klikova',
    thenSix: 'zatim još šest',
    tempo: 'tempo',
    went: select({
      steady: 'Drži se',
      faster: '{percent} brže',
      slower: '{percent} sporije',
    }),

    // ── The instrument's name, to a screen reader ──
    atRest: 'Njihalo iznad jedanaest perli, nepomično',
    click: 'Njihalo iznad jedanaest perli: klik {click}\u00a0od\u00a011',
    told: select({
      steady: 'Njihalo iznad jedanaest perli: tempo se držao',
      faster:
        'Njihalo iznad jedanaest perli: tempo se ubrzao za {number}\u00a0posto',
      slower:
        'Njihalo iznad jedanaest perli: tempo se usporio za {number}\u00a0posto',
    }),
  } satisfies Translation<LitPendulumMessages>,
  { sameAsEnglish: ['tempo'] },
)
