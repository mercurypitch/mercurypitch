// ============================================================
// The Ear Lab stage's own words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarStageMessages } from './ear-stage.messages'

export const MESSAGES = registerCatalog('i18n:ear-stage.it', {
  begin: 'Inizia',

  autoAdvance: 'Avanti in automatico',
  autoAdvanceOn:
    'Avanti in automatico, attivo: dopo la soluzione arriva la domanda\u00a0successiva',
  autoAdvanceOff:
    'Avanti in automatico, disattivato: ogni soluzione aspetta “Avanti”',

  phraseSoFar: 'La tua risposta finora',
  micSoFar: 'Quello che il microfono ha sentito finora',
  phraseCount: plural({
    one: '{count}\u00a0su\u00a0{n}',
    many: '{count}\u00a0su\u00a0{n}',
    other: '{count}\u00a0su\u00a0{n}',
  }),
  takeOneBack: 'Cancella l’ultima nota',
  topRung: '8 è di nuovo casa, un’ottava più su: in cima alla\u00a0scala.',

  answerTap: 'Con i tasti',
  answerSing: 'Al microfono',
  useTap: 'Rispondi con i tasti',
} satisfies Translation<EarStageMessages>)
