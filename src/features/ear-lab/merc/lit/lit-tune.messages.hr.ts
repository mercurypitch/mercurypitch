// ============================================================
// The lit tune's words, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitTuneMessages } from './lit-tune.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-tune.hr', {
  atRest: plural({
    one: 'Melodija od {n}\u00a0tona u dva reda, jedan za svako slušanje',
    few: 'Melodija od {n}\u00a0tona u dva reda, jedan za svako slušanje',
    other: 'Melodija od {n}\u00a0tonova u dva reda, jedan za svako slušanje',
  }),
  soundingFirst: plural({
    one: 'Melodija od {n}\u00a0tona, prvi put: čuješ {note}.\u00a0ton',
    few: 'Melodija od {n}\u00a0tona, prvi put: čuješ {note}.\u00a0ton',
    other: 'Melodija od {n}\u00a0tonova, prvi put: čuješ {note}.\u00a0ton',
  }),
  soundingSecond: plural({
    one: 'Melodija od {n}\u00a0tona, drugi put: čuješ {note}.\u00a0ton',
    few: 'Melodija od {n}\u00a0tona, drugi put: čuješ {note}.\u00a0ton',
    other: 'Melodija od {n}\u00a0tonova, drugi put: čuješ {note}.\u00a0ton',
  }),
  movedUp: plural({
    one: 'Melodija od {n}\u00a0tona: {note}.\u00a0ton je sad viši',
    few: 'Melodija od {n}\u00a0tona: {note}.\u00a0ton je sad viši',
    other: 'Melodija od {n}\u00a0tonova: {note}.\u00a0ton je sad viši',
  }),
  movedDown: plural({
    one: 'Melodija od {n}\u00a0tona: {note}.\u00a0ton je sad niži',
    few: 'Melodija od {n}\u00a0tona: {note}.\u00a0ton je sad niži',
    other: 'Melodija od {n}\u00a0tonova: {note}.\u00a0ton je sad niži',
  }),
  playing: select({ first: 'Prvi put', second: 'Drugi put' }),
  moved: select({ up: 'sad viši', down: 'sad niži' }),
} satisfies Translation<LitTuneMessages>)
