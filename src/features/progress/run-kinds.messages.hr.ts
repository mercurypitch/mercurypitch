// ============================================================
// Run kinds, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { RunKindMessages } from './run-kinds.messages'

export const MESSAGES = registerCatalog('i18n:run-kinds.hr', {
  pill: select({
    practice: 'Pjevanje',
    exercise: 'Vježba',
    challenge: 'Izazov',
    weekly: 'Legend',
  }),

  run: select({
    practice: 'Slobodno pjevanje',
    exercise: 'Vježba',
    challenge: 'Izazov',
    weekly: 'Pokušaj za\u00a0Legend',
  }),

  group: select({
    practice: 'Pjevanje',
    exercise: 'Vježbe',
    challenge: 'Izazovi',
    weekly: 'Pokušaji za\u00a0Legend',
  }),

  blurb: select({
    practice:
      'Slobodno pjevanje uz melodiju po tvom izboru. Rezultat je za tebe i\u00a0nikad ne ide na tablicu: težinu biraš\u00a0ti.',
    exercise:
      'Jedna od vježbi iz aplikacije. Uvijek je ista, pa svoje krugove možeš uspoređivati kroz\u00a0vrijeme.',
    challenge:
      'Zadatak s\u00a0točno određenim ciljem. Svi pjevaju isto, pa rezultat ide na\u00a0tablicu.',
    weekly:
      'Legend je jedna melodija koju svi pjevaju. Rezultat ide na tablicu, a\u00a0ona kreće ispočetka sa svakom novom\u00a0melodijom.',
  }),
} satisfies Translation<RunKindMessages>)
