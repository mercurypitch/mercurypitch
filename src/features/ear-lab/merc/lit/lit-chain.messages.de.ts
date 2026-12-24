// ============================================================
// The lit chain's words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A bead of light is a `Perle`, and the ladder it drops onto the `Tonleiter`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitChainMessages } from './lit-chain.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-chain.de', {
  hidden: plural({
    one: 'Eine Kette aus {n} Perle, ihre Höhe noch verborgen',
    other: 'Eine Kette aus {n} Perlen, ihre Höhen noch verborgen',
  }),
  sounding: plural({
    one: 'Eine Kette aus {n} Perle, Ton {note} klingt',
    other: 'Eine Kette aus {n} Perlen, Ton {note} klingt',
  }),
  allMatched: plural({
    one: 'Eine Kette aus {n} Perle auf der Tonleiter, richtig',
    other: 'Eine Kette aus {n} Perlen auf der Tonleiter, alle richtig',
  }),
  someOff: plural({
    one: 'Eine Kette aus {n} Perle auf der Tonleiter, {missed} daneben',
    other: 'Eine Kette aus {n} Perlen auf der Tonleiter, {missed} daneben',
  }),

  heldUnder: 'I wird unter der Linie gehalten',

  firstSlip: 'weicht bei Ton {note} ab',
} satisfies Translation<LitChainMessages>)
