// ============================================================
// What a share card claims of a moment, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A mark can be an `insignia` or a `logro`, so its claim leaves the gender
// out: `Has conseguido {name}`. What moved in a voice names its unit, as a
// bare `+2 de precisión` could be read as a percent.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressMomentMessages } from './progress-moment.messages'

export const MESSAGES = registerCatalog('i18n:progress-moment.es', {
  unlocked: 'Has conseguido «{name}»',

  best: 'Nueva mejor marca en {name}',
  bestBy: plural({
    one: '{n} punto por encima de tu mejor marca anterior.',
    many: '{n} de puntos por encima de tu mejor marca anterior.',
    other: '{n} puntos por encima de tu mejor marca anterior.',
  }),

  voiceMoved: 'Tu huella vocal ha cambiado',
  rangeBy: plural({
    one: '{n} semitono de rango',
    many: '{n} de semitonos de rango',
    other: '{n} semitonos de rango',
  }),
  accuracyBy: plural({
    one: '{n} punto de precisión',
    many: '{n} de puntos de precisión',
    other: '{n} puntos de precisión',
  }),
  steadinessBy: plural({
    one: '{n} punto de estabilidad',
    many: '{n} de puntos de estabilidad',
    other: '{n} puntos de estabilidad',
  }),

  streak: plural({
    one: 'Racha de {n} día de práctica',
    many: 'Racha de {n} de días de práctica',
    other: 'Racha de {n} días de práctica',
  }),
  streakLine: 'Tu ritmo de práctica sigue activo.',

  scored: '{percent} en {name}',
  challengeLine: select({
    weekly: 'Tu último intento en Legend.',
    challenge: 'Tu última ronda en un reto.',
  }),

  cameBack: 'Has vuelto',
  cameBackLine: plural({
    one: 'Esta práctica llega tras una pausa de {n} día.',
    many: 'Esta práctica llega tras una pausa de {n} de días.',
    other: 'Esta práctica llega tras una pausa de {n} días.',
  }),

  latest: 'Última práctica registrada',
  latestScored: 'Última práctica: {percent}',

  voiceSaved: 'Tu huella vocal está guardada',
  voiceTwin: 'Compartes rango con {singer}',
  voiceRange: 'Rango de {low} a {high}',

  // ── A place in the league ──
  league: 'Liga',
  leagueTitle: 'Esta semana estás en {league}.',
  leagueUnnamed: 'Tu semana actual en la liga está registrada.',
  leagueReason:
    'Tu puesto actual en la liga es el resultado reciente más claro.',
  leagueRank: 'Puesto actual',
  leaguePoints: 'Puntos de la liga',
} satisfies Translation<ProgressMomentMessages>)
