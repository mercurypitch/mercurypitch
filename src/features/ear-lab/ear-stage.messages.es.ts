// ============================================================
// The Ear Lab stage's own words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A trial and a round are both a `pregunta`, and the two ways to answer are
// `En pantalla` and `Cantar o tocar`: `Tocar` alone would be both.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarStageMessages } from './ear-stage.messages'

export const MESSAGES = registerCatalog('i18n:ear-stage.es', {
  begin: 'Empezar',

  autoAdvance: 'Avance automático',
  autoAdvanceOn:
    'Avance automático activado: la siguiente pregunta llega tras el veredicto',
  autoAdvanceOff:
    'Avance automático desactivado: cada veredicto espera a «Siguiente»',

  phraseSoFar: 'Tu frase hasta ahora',
  micSoFar: 'Lo que el micrófono ha oído hasta ahora',
  phraseCount: plural({
    one: '{count} de {n}',
    many: '{count} de {n}',
    other: '{count} de {n}',
  }),
  takeOneBack: 'Quitar la última nota',
  topRung: '8 vuelve a ser casa, una octava arriba: el peldaño más alto.',

  answerTap: 'En pantalla',
  answerSing: 'Cantar o tocar',
  useTap: 'Responder en pantalla',
} satisfies Translation<EarStageMessages>)
