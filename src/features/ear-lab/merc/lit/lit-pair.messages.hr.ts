// ============================================================
// The lit pair's words, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The lens is a magnifying glass: `leća` is also a lentil. The mark says the
// tone (`viši ton`), as the quiz's question does.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitPairMessages } from './lit-pair.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-pair.hr', {
  atRest: 'Dvije žice pod povećalom',
  sounding: select({
    first: 'Dvije žice pod povećalom: čuješ prvu',
    second: 'Dvije žice pod povećalom: čuješ drugu',
  }),
  answer: select({
    first: 'Dvije žice pod povećalom: prva je viša',
    second: 'Dvije žice pod povećalom: druga je viša',
  }),
  higher: 'viši',
} satisfies Translation<LitPairMessages>)
