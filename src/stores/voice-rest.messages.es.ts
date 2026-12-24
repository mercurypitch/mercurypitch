// ============================================================
// The voice rest, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// `{rest}` takes `min`, which has one form for every number: the form of the
// sentence is chosen by `{n}`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { VoiceRestMessages } from './voice-rest.messages'

export const MESSAGES = registerCatalog('i18n:voice-rest.es', {
  // ── The two notices ──
  due: plural({
    one: 'Llevas {n} minuto cantando. Descansa la voz {rest}\u00a0min. El reloj sigue cuando pares.',
    many: 'Llevas {n} de minutos cantando. Descansa la voz {rest}\u00a0min. El reloj sigue cuando pares.',
    other:
      'Llevas {n} minutos cantando. Descansa la voz {rest}\u00a0min. El reloj sigue cuando pares.',
  }),
  over: plural({
    one: 'Fin del descanso: {n} minuto sin cantar. Puedes seguir cuando quieras.',
    many: 'Fin del descanso: {n} de minutos sin cantar. Puedes seguir cuando quieras.',
    other:
      'Fin del descanso: {n} minutos sin cantar. Puedes seguir cuando quieras.',
  }),

  // ── The pill ──
  singing: 'Cantando, faltan {time} para el descanso',
  resting: 'Descansando la voz, quedan {time}',
  rest: 'Descansar',
  resume: 'Reanudar',
  startTip: plural({
    one: 'Empezar ya el descanso de {n} minuto',
    many: 'Empezar ya el descanso de {n} de minutos',
    other: 'Empezar ya el descanso de {n} minutos',
  }),
  endTip: 'Terminar el descanso y volver a cantar',
  startName: plural({
    one: 'Descansar: empezar ya el descanso de {n} minuto. {state}.',
    many: 'Descansar: empezar ya el descanso de {n} de minutos. {state}.',
    other: 'Descansar: empezar ya el descanso de {n} minutos. {state}.',
  }),
  endName: 'Reanudar: terminar el descanso y volver a cantar. {state}.',
} satisfies Translation<VoiceRestMessages>)
