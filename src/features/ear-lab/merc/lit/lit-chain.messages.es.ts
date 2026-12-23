// ============================================================
// The lit chain's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A bead of light is a `perla`: `cuenta` is an account everywhere else.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitChainMessages } from './lit-chain.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-chain.es', {
  hidden: plural({
    one: 'Una cadena de {n} perla, con su altura aún oculta',
    many: 'Una cadena de {n} de perlas, con su altura aún oculta',
    other: 'Una cadena de {n} perlas, con su altura aún oculta',
  }),
  sounding: plural({
    one: 'Una cadena de {n} perla; suena la nota {note}',
    many: 'Una cadena de {n} de perlas; suena la nota {note}',
    other: 'Una cadena de {n} perlas; suena la nota {note}',
  }),
  allMatched: plural({
    one: 'Una cadena de {n} perla en la escalera, acertada',
    many: 'Una cadena de {n} de perlas en la escalera, todas acertadas',
    other: 'Una cadena de {n} perlas en la escalera, todas acertadas',
  }),
  someOff: plural({
    one: 'Una cadena de {n} perla en la escalera, {missed} sin acertar',
    many: 'Una cadena de {n} de perlas en la escalera, {missed} sin acertar',
    other: 'Una cadena de {n} perlas en la escalera, {missed} sin acertar',
  }),

  heldUnder: 'El acorde I se mantiene debajo de la línea',

  firstSlip: 'se desvía en la nota {note}',
} satisfies Translation<LitChainMessages>)
