// ============================================================
// The lit chain's words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The beads are `le perline`, the ladder `la scala`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitChainMessages } from './lit-chain.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-chain.it', {
  hidden: plural({
    one: 'Una catena di {n}\u00a0perlina, a un’altezza ancora nascosta',
    many: 'Una catena di {n}\u00a0di perline, ad altezze ancora nascoste',
    other: 'Una catena di {n}\u00a0perline, ad altezze ancora nascoste',
  }),
  sounding: plural({
    one: 'Una catena di {n}\u00a0perlina: senti la nota\u00a0{note}',
    many: 'Una catena di {n}\u00a0di perline: senti la nota\u00a0{note}',
    other: 'Una catena di {n}\u00a0perline: senti la nota\u00a0{note}',
  }),
  allMatched: plural({
    one: 'Una catena di {n}\u00a0perlina sulla scala, giusta',
    many: 'Una catena di {n}\u00a0di perline sulla scala, tutte giuste',
    other: 'Una catena di {n}\u00a0perline sulla scala, tutte giuste',
  }),
  someOff: plural({
    one: 'Una catena di {n}\u00a0perlina sulla scala, {missed}\u00a0fuori posto',
    many: 'Una catena di {n}\u00a0di perline sulla scala, {missed}\u00a0fuori posto',
    other:
      'Una catena di {n}\u00a0perline sulla scala, {missed}\u00a0fuori posto',
  }),
  // The chord sounds as long as the line does: it is higher than the bass, so
  // it cannot be `sotto la linea di basso`.
  heldUnder: 'L’accordo I, tenuto durante la linea di basso',
  firstSlip: 'primo intoppo: nota\u00a0{note}',
} satisfies Translation<LitChainMessages>)
