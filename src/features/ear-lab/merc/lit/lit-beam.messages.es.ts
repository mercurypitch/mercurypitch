// ============================================================
// The beam's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The beam is a `balanza` with two `platillos`, and a note that leans `tira`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitBeamMessages } from './lit-beam.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-beam.es', {
  level: 'Una balanza de dos platillos, nivelada',
  sounding: select({
    first: 'Una balanza de dos platillos; suena la primera nota',
    second: 'Una balanza de dos platillos; suena la segunda nota',
  }),
  tipped: select({
    first: 'Una balanza inclinada hacia la primera nota: {leaning}; {other}',
    second: 'Una balanza inclinada hacia la segunda nota: {leaning}; {other}',
  }),
  tippedAlone: select({
    first: 'Una balanza inclinada hacia la primera nota: {leaning}',
    second: 'Una balanza inclinada hacia la segunda nota: {leaning}',
  }),
  pan: select({ first: 'Primera', second: 'Segunda' }),
} satisfies Translation<LitBeamMessages>)
