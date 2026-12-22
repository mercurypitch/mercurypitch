// ============================================================
// What the Progress record could read, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// What the English calls a session here is one scored run, so it is a
// `ronda puntuada`, as everywhere else on the page. Each of these can open a
// sentence: `Historial de huellas vocales no disponible. Se sigue mostrando
// el registro disponible.`

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ProgressCoverageMessages } from './progress-coverage.messages'

export const MESSAGES = registerCatalog('i18n:progress-coverage.es', {
  // ── The scored sessions ──
  sessions: 'Todas las rondas puntuadas disponibles ahora',
  sessionsLatestOf: plural({
    one: 'Última {loaded} de {n} ronda puntuada',
    many: 'Últimas {loaded} de {n} de rondas puntuadas',
    other: 'Últimas {loaded} de {n} rondas puntuadas',
  }),
  sessionsLatest: plural({
    one: '{n} ronda puntuada, la última',
    many: 'Últimas {n} de rondas puntuadas',
    other: 'Últimas {n} rondas puntuadas',
  }),
  sessionsUnavailable: 'Historial de rondas puntuadas no disponible',
  sessionsSource:
    'Los resultados de canto, ejercicios, retos e intentos en Legend salen de este mismo registro.',

  weeks: '13 semanas naturales',

  // ── The parts that could not be read ──
  voiceprintsUnavailable: 'Historial de huellas vocales no disponible',
  activityUnavailable: 'Actividad de la cuenta no disponible',
  marksUnavailable: 'Distinciones conseguidas no disponibles',
  minutesNotShown: 'No se muestran los minutos de práctica',
} satisfies Translation<ProgressCoverageMessages>)
