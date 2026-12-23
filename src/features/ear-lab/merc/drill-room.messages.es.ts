// ============================================================
// The drill room, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A round is a `pregunta`, in Pulse a `ritmo` and in The Chart a
// `partitura`; a calibration's track is a `pista`. The three buttons after a
// miss share one row, so `Hear it again` is `Otra vez`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { DrillRoomMessages } from './drill-room.messages'

export const MESSAGES = registerCatalog('i18n:ear-drill-room.es', {
  // ── The head ──
  sealed: 'Sellada',
  help: 'Sobre {drill} y sus ajustes',

  // ── The pill: how far the run is ──
  left: plural({
    one: 'queda {n}',
    many: 'unas {n} más',
    other: 'unas {n} más',
  }),
  track: plural({
    one: 'Pista {index} de {n}',
    many: 'Pista {index} de {n}',
    other: 'Pista {index} de {n}',
  }),
  round: plural({
    one: 'Pregunta {index} de {n}',
    many: 'Pregunta {index} de {n}',
    other: 'Pregunta {index} de {n}',
  }),
  call: plural({
    one: 'Ritmo {index} de {n}',
    many: 'Ritmo {index} de {n}',
    other: 'Ritmo {index} de {n}',
  }),
  chart: plural({
    one: 'Partitura {index} de {n}',
    many: 'Partitura {index} de {n}',
    other: 'Partitura {index} de {n}',
  }),
  answered: plural({
    one: '{n} de {total} respondida',
    many: '{n} de {total} respondidas',
    other: '{n} de {total} respondidas',
  }),
  staircase: 'La escalera hasta ahora: {answers}, {turns}',
  staircaseStill: 'La escalera aún no se ha movido',

  // ── The pads ──
  answer: 'Respuesta',
  pick: 'La tuya',
  truth: 'La correcta',
  judged: select({
    right: '{name}. La tuya, y es la correcta',
    wrong: '{name}. La tuya, pero no es la correcta',
    truth: '{name}. La correcta',
  }),
  flat: '{degree} bemol',
  sharp: '{degree} sostenido',
  yourPhrase: 'Tu frase',
  yourRoots: 'Tus fundamentales',

  // ── Under the mic, where an answer is sung ──
  mic: select({ wait: 'Primero escucha', ready: 'Listo', done: 'Cerrado' }),

  // ── The row under the pads ──
  again: 'Otra vez',
  againLeft: plural({
    one: 'Otra vez · queda {n}',
    many: 'Otra vez · quedan {n}',
    other: 'Otra vez · quedan {n}',
  }),
  compare: 'Comparar',
  listening: 'Escucha',
  yourCall: 'Tú decides',
  nextSoon: 'Ya viene la siguiente',
  next: 'Siguiente',

  // ── On the plate a run ends on ──
  whatNext: 'Qué hacer ahora',

  // ── The "?" sheet: a heading over each part of it ──
  instrument: 'El instrumento',
  sound: 'Sonido',
  click: 'El clic',
  roundTrip: 'Ida y vuelta',
  roundTripUnknown: 'Aún sin medir: los toques cuentan tal como llegan.',
  whyNoPercent: 'Por qué no hay porcentajes',

  // ── The sheet over a run whose sound was taken away ──
  resume: 'Reanudar',

  // ── The sheet before a calibration ──
  calibrationTerms: 'Cómo funciona la calibración',
} satisfies Translation<DrillRoomMessages>)
