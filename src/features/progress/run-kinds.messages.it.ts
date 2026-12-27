// ============================================================
// Run kinds, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { RunKindMessages } from './run-kinds.messages'

export const MESSAGES = registerCatalog('i18n:run-kinds.it', {
  // `Canto libero` has twelve characters, and the pill nine.
  pill: select({
    practice: 'Canto',
    exercise: 'Esercizio',
    challenge: 'Sfida',
    weekly: 'Legend',
  }),

  run: select({
    practice: 'Canto libero',
    exercise: 'Esercizio',
    challenge: 'Sfida',
    weekly: 'Tentativo Legend',
  }),

  group: select({
    practice: 'Canto',
    exercise: 'Esercizi',
    challenge: 'Sfide',
    weekly: 'Tentativi Legend',
  }),

  blurb: select({
    practice:
      'Canto libero su una melodia scelta da te. Il punteggio è per te e non va mai in classifica: la difficoltà la scegli\u00a0tu.',
    exercise:
      'Un esercizio dell’app, sempre uguale: così puoi confrontare tra loro le tue sessioni nel\u00a0tempo.',
    challenge:
      'Un compito preciso, con un punteggio fisso da raggiungere. Tutti cantano la stessa cosa, quindi c’è una\u00a0classifica.',
    weekly:
      'Una melodia Legend, la stessa per tutti. C’è una classifica, che riparte da zero a ogni nuova\u00a0melodia.',
  }),
} satisfies Translation<RunKindMessages>)
