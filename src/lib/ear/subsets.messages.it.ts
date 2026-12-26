// ============================================================
// The Ear Lab's words about a lesson's set, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `{list}` stands before a colon, so nothing agrees with it: it can hold signs,
// degrees or meters.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarSubsetsMessages } from './subsets.messages'

export const MESSAGES = registerCatalog('i18n:ear-subsets.it', {
  listAnd: '{list} e {last}',
  listOr: '{list} o {last}',
  setLine: select({
    '2/6': 'Questa volta solo {list}: due su\u00a0sei.',
    '3/6': 'Questa volta solo {list}: tre su\u00a0sei.',
    '4/6': 'Questa volta solo {list}: quattro su\u00a0sei.',
    '5/6': 'Questa volta solo {list}: cinque su\u00a0sei.',
    '2/12': 'Questa volta solo {list}: due su\u00a0dodici.',
    '3/12': 'Questa volta solo {list}: tre su\u00a0dodici.',
    '4/12': 'Questa volta solo {list}: quattro su\u00a0dodici.',
    '5/12': 'Questa volta solo {list}: cinque su\u00a0dodici.',
    '6/12': 'Questa volta solo {list}: sei su\u00a0dodici.',
    '7/12': 'Questa volta solo {list}: sette su\u00a0dodici.',
    '8/12': 'Questa volta solo {list}: otto su\u00a0dodici.',
    '9/12': 'Questa volta solo {list}: nove su\u00a0dodici.',
    '10/12': 'Questa volta solo {list}: dieci su\u00a0dodici.',
    '11/12': 'Questa volta solo {list}: undici su\u00a0dodici.',
  }),
  setLineMany: plural({
    one: 'Questa volta solo {list}: {n}\u00a0su\u00a0{whole}.',
    many: 'Questa volta solo {list}: {n}\u00a0su\u00a0{whole}.',
    other: 'Questa volta solo {list}: {n}\u00a0su\u00a0{whole}.',
  }),
  setLineMetres: select({
    '2/5': 'Questa volta solo {list}: due dei cinque\u00a0tempi.',
    '3/5': 'Questa volta solo {list}: tre dei cinque\u00a0tempi.',
    '4/5': 'Questa volta solo {list}: quattro dei cinque\u00a0tempi.',
    // `Solo` and all five would contradict each other.
    '5/5': 'Questa volta {list}: tutti e cinque i\u00a0tempi.',
  }),
  setLineMetresMany: plural({
    one: 'Questa volta solo {list}: {n}\u00a0tempo su\u00a0{whole}.',
    many: 'Questa volta solo {list}: {n}\u00a0di tempi su\u00a0{whole}.',
    other: 'Questa volta solo {list}: {n}\u00a0tempi su\u00a0{whole}.',
  }),
  ratingApart:
    'Queste risposte hanno una valutazione a parte: quella in “{drill}” resta\u00a0com’è.',
} satisfies Translation<EarSubsetsMessages>)
