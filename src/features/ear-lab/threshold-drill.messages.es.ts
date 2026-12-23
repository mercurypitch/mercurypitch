// ============================================================
// The threshold drills' shell, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The level that moves is named by its caption, a noun of any gender, so a
// colon stands where English writes a verb after it. A calibration marks
// `el cristal`, and what it gives is a `lectura`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ThresholdDrillMessages } from './threshold-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-threshold-drill.es', {
  // ── The calibration ──
  calibration: 'Calibración',
  ritualStatus:
    'Tres mediciones independientes a la vez, con las preguntas mezcladas y los resultados combinados. Solo esta lectura marca el cristal.',
  ritualSub: 'unas 50 preguntas · marca el cristal',
  ritualNote:
    'Sin ayudas ni segundos intentos, y sin más adaptación que la de la propia escalera. Si paras la calibración, no marca nada.',

  // ── The pads at rest: a practice run, or a calibration ──
  practice: 'Ronda de práctica',
  practiceSub: 'cerca de un minuto',
  calibrationSub: 'unas 50 preguntas',

  // ── After a verdict: where the staircase goes next ──
  levelHolds: '{caption}: sigue en {level}',
  levelMoves: '{caption}: {from} → {to}',
  trackLevelHolds: 'Pista {track} · {caption}: sigue en {level}',
  trackLevelMoves: 'Pista {track} · {caption}: {from} → {to}',

  runLevel: '{caption} {level}',
  playing: plural({
    one: 'Reproduciendo {step} de {n}',
    many: 'Reproduciendo {step} de {n}',
    other: 'Reproduciendo {step} de {n}',
  }),

  // ── A run stopped before it could read anything ──
  stoppedTracks:
    'Se ha parado antes de que terminaran las pistas. Una calibración solo cuenta si las tres llegan al final, así que no se ha marcado nada.',
  stoppedStaircase:
    'Se ha parado antes de que la escalera cambiara de sentido. Aún no hay lectura, y no se ha marcado nada.',

  // ── The three tracks' pendulums, to a screen reader ──
  pendulums: 'Los péndulos de las tres pistas: {tracks}',
  pendulumTrack: plural({
    one: '{track}, {count} de {n}',
    many: '{track}, {count} de {n}',
    other: '{track}, {count} de {n}',
  }),
} satisfies Translation<ThresholdDrillMessages>)
