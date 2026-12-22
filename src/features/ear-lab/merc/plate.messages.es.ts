// ============================================================
// The plates of the Ear Lab, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// One answer given for another `te ha sonado a` the other, as in Merc's own
// lines, and where a run slipped is `Qué se escapa`: neither blames anybody.
// A stopped run is `Sin terminar`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarPlateMessages } from './plate.messages'

export const MESSAGES = registerCatalog('i18n:ear-plate.es', {
  // ── The head: what the number is ──
  reading: 'Lectura',
  stopped: 'Sin terminar',
  practice: 'Práctica',
  sealedReading: 'La lectura sellada',

  // ── The badge beside it: what the run was ──
  run: select({
    sealed: 'Calibración sellada',
    short: 'Provisional · ronda corta',
    provisional: 'Práctica · provisional',
    practice: 'Práctica',
    today: 'Ronda corta de hoy',
    rated: 'Ronda con índice',
    pair: 'No cuenta para el índice',
  }),

  // ── Under the number ──
  higherIsSurer: 'más alto, más seguridad',
  ofRounds: plural({ one: 'de {n}', many: 'de {n}', other: 'de {n}' }),
  against: '{first} frente a {second}',
  // Two of the faculties are masculine, so `sellada` goes with the reading.
  facultySealed: '{faculty}, lectura sellada: {reading}',
  tracks: 'Pistas {tracks}',

  // ── The run's answers, a dot each ──
  roundByRound: 'Pregunta a pregunta',
  dot: select({
    right: '{round}: acierto',
    skipped: '{round}: sin responder',
    missed: '{round}: sin acertar',
  }),

  // ── Where it slipped ──
  whereItSlipped: 'Qué se escapa',
  heardAs: '{expected} te ha sonado a {answered}',

  // ── Lines under the number ──
  stoppedEarly:
    'Se ha parado antes de la primera respuesta. No se ha marcado nada.',
  settling: plural({
    one: 'Provisional: en ajuste durante {n} respuesta más',
    many: 'Provisional: en ajuste durante {n} de respuestas más',
    other: 'Provisional: en ajuste durante {n} respuestas más',
  }),
  settlingCalls: plural({
    one: 'Provisional: en ajuste durante {n} ritmo más',
    many: 'Provisional: en ajuste durante {n} de ritmos más',
    other: 'Provisional: en ajuste durante {n} ritmos más',
  }),
  settlingCharts: plural({
    one: 'Provisional: en ajuste durante {n} partitura más',
    many: 'Provisional: en ajuste durante {n} de partituras más',
    other: 'Provisional: en ajuste durante {n} partituras más',
  }),

  // ── What next: the buttons under the plate ──
  nextForToday: 'Siguiente de hoy: {drill}',
  seeTheDay: 'Ver el día',
  runAgain: 'Otra ronda',
  calibrateName: 'Calibrar: una ronda sellada, unas 50 preguntas',
  whatIndexCounts: 'Qué cuenta en el Mercury Index',
  doneBack: select({
    today: 'Hecho, volver a «Hoy»',
    station: 'Hecho, volver a la estación',
    bench: 'Hecho, volver al banco de trabajo',
  }),
} satisfies Translation<EarPlateMessages>)
