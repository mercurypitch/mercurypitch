// ============================================================
// The dial, Leap's instrument, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitDialMessages } from './lit-dial.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-dial.es', {
  // ── Drawn, in lower case ──
  root: 'fundamental',
  octave: 'octava',
  semitones: plural({
    one: '{n} semitono',
    many: '{n} de semitonos',
    other: '{n} semitonos',
  }),

  // ── The instrument's name, to a screen reader ──
  atRest: 'Un arco de doce semitonos, en reposo',
  sounding: 'Un arco de doce semitonos: suena la nota {note}',
  hunting: 'Un arco de doce semitonos: la aguja busca',
  told: plural({
    one: 'Un arco de doce semitonos: {name}, {n} semitono',
    many: 'Un arco de doce semitonos: {name}, {n} de semitonos',
    other: 'Un arco de doce semitonos: {name}, {n} semitonos',
  }),
} satisfies Translation<LitDialMessages>)
