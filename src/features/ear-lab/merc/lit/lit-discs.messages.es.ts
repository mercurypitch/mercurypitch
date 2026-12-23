// ============================================================
// Stack's discs of light, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// The lowest disc has room for nine letters: the root is `fund.`, for
// `fundamental`, beside figures such as `♭3` and `5`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitDiscsMessages } from './lit-discs.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-discs.es', {
  root: 'fund.',
  semitones: 'semitonos',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Una pila de discos, en reposo',
  sounding: 'Una pila de discos: suena el acorde',
  told: plural({
    one: 'Una pila de {n} disco: {chord}',
    many: 'Una pila de {n} de discos: {chord}',
    other: 'Una pila de {n} discos: {chord}',
  }),
} satisfies Translation<LitDiscsMessages>)
