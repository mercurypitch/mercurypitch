// ============================================================
// The Ear Lab's words about a lesson's set, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// What a set counts (intervals, degrees, chords, meters) is masculine in
// Spanish: `cuatro de los doce`. No list a lesson writes today ends in a word
// that turns `y` into `e` or `o` into `u`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarSubsetsMessages } from './subsets.messages'

export const MESSAGES = registerCatalog('i18n:ear-subsets.es', {
  listAnd: '{list} y {last}',
  listOr: '{list} o {last}',

  setLine: select({
    '2/6': 'Esta vez solo {list}, dos de los seis.',
    '3/6': 'Esta vez solo {list}, tres de los seis.',
    '4/6': 'Esta vez solo {list}, cuatro de los seis.',
    '5/6': 'Esta vez solo {list}, cinco de los seis.',
    '2/12': 'Esta vez solo {list}, dos de los doce.',
    '3/12': 'Esta vez solo {list}, tres de los doce.',
    '4/12': 'Esta vez solo {list}, cuatro de los doce.',
    '5/12': 'Esta vez solo {list}, cinco de los doce.',
    '6/12': 'Esta vez solo {list}, seis de los doce.',
    '7/12': 'Esta vez solo {list}, siete de los doce.',
    '8/12': 'Esta vez solo {list}, ocho de los doce.',
    '9/12': 'Esta vez solo {list}, nueve de los doce.',
    '10/12': 'Esta vez solo {list}, diez de los doce.',
    '11/12': 'Esta vez solo {list}, once de los doce.',
  }),
  setLineMany: plural({
    one: 'Esta vez solo {list}, {n} de los {whole}.',
    many: 'Esta vez solo {list}, {n} de los {whole}.',
    other: 'Esta vez solo {list}, {n} de los {whole}.',
  }),
  setLineMetres: select({
    '2/5': 'Esta vez solo {list}, dos de los cinco compases.',
    '3/5': 'Esta vez solo {list}, tres de los cinco compases.',
    '4/5': 'Esta vez solo {list}, cuatro de los cinco compases.',
    '5/5': 'Esta vez solo {list}, los cinco compases.',
  }),
  setLineMetresMany: plural({
    one: 'Esta vez solo {list}, {n} de los {whole} compases.',
    many: 'Esta vez solo {list}, {n} de los {whole} compases.',
    other: 'Esta vez solo {list}, {n} de los {whole} compases.',
  }),

  ratingApart: 'Se miden aparte: tu índice de {drill} se queda como está.',
} satisfies Translation<EarSubsetsMessages>)
