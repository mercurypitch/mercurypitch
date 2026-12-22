// ============================================================
// The Ear Lab's headline, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The English says "Index" for short. In Spanish `índice` is a drill's
// rating, so the Mercury Index keeps its whole name.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarHeadlineMessages } from './ear-headline.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-headline.es',
  {
    // ── A sealed Index ──
    index: 'Mercury Index {index}.',
    indexWas: 'En {month} estaba en {index}.',
    sealed: 'Sellado el {date}.',

    // ── The cents, before a seal ──
    cents: plural({
      one: '{n} cent.',
      many: '{n} de cents.',
      other: '{n} cents.',
    }),
    centsWere: plural({
      one: 'En {month} era {n}.',
      many: 'En {month} eran {n}.',
      other: 'En {month} eran {n}.',
    }),
    unmarked: 'Haz una calibración para marcar el cristal.',

    // ── Before either ──
    nothing: 'Aún no hay nada medido.',
    nothingNext: 'Dos minutos con Por un pelo dan una primera lectura.',
  } satisfies Translation<EarHeadlineMessages>,
  { sameAsEnglish: ['cents'] },
)
