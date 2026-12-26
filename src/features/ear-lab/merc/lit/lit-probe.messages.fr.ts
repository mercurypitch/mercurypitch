// ============================================================
// The glass orb's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A degree is its number alone, so `le degré` stands before it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LitProbeMessages } from './lit-probe.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-probe.fr', {
  atRest: 'Une boule de verre au-dessus de la gamme',
  cadence: 'Une boule de verre, accord {chord} sur 4 de la cadence',
  ringing: 'Une boule de verre\u00a0: tu entends la note',
  told: 'Une boule de verre au-dessus de la gamme\u00a0: le degré {degree}',
  home: 'maison',
} satisfies Translation<LitProbeMessages>)
