// ============================================================
// The lit tune's words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitTuneMessages } from './lit-tune.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-tune.it', {
  atRest: plural({
    one: 'Una melodia di {n}\u00a0nota in due file, una per ascolto',
    many: 'Una melodia di {n}\u00a0di note in due file, una per ascolto',
    other: 'Una melodia di {n}\u00a0note in due file, una per ascolto',
  }),
  soundingFirst: plural({
    one: 'Una melodia di {n}\u00a0nota, prima volta: senti la nota {note}',
    many: 'Una melodia di {n}\u00a0di note, prima volta: senti la nota {note}',
    other: 'Una melodia di {n}\u00a0note, prima volta: senti la nota {note}',
  }),
  soundingSecond: plural({
    one: 'Una melodia di {n}\u00a0nota, seconda volta: senti la nota {note}',
    many: 'Una melodia di {n}\u00a0di note, seconda volta: senti la nota {note}',
    other: 'Una melodia di {n}\u00a0note, seconda volta: senti la nota {note}',
  }),
  movedUp: plural({
    one: 'La melodia di {n}\u00a0nota: la nota {note} è salita',
    many: 'La melodia di {n}\u00a0di note: la nota {note} è salita',
    other: 'La melodia di {n}\u00a0note: la nota {note} è salita',
  }),
  movedDown: plural({
    one: 'La melodia di {n}\u00a0nota: la nota {note} è scesa',
    many: 'La melodia di {n}\u00a0di note: la nota {note} è scesa',
    other: 'La melodia di {n}\u00a0note: la nota {note} è scesa',
  }),
  playing: select({ first: 'Prima volta', second: 'Seconda volta' }),
  moved: select({ up: 'è salita', down: 'è scesa' }),
} satisfies Translation<LitTuneMessages>)
