// ============================================================
// A station's sheet, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A drill says what it asks with an imperative (`Di el grado`) or a question
// without its marks (`Qué sonido es más agudo`), as on the bench.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StationSheetMessages } from './station-sheet.messages'

export const MESSAGES = registerCatalog('i18n:ear-station-sheet.es', {
  // ── What a station measures, under its name ──
  measures: select({
    resolution: 'La diferencia más pequeña que aún distingue tu oído.',
    function: 'Dónde está una nota en su tonalidad y adónde quiere ir.',
    shape: 'La distancia y la dirección entre las notas.',
    colour: 'Cómo suenan los acordes, solos y seguidos, y qué hace una mezcla.',
    time: 'Dónde cae cada tiempo y con qué regularidad.',
    wild: 'El mismo oído, en las canciones que cantas.',
  }),

  // ── Merc's line ──
  line: select({
    resolution:
      'La regla más fina del banco de trabajo: Por un pelo. Empieza por ahí.',
    function: 'Casa te sirve en canciones de verdad. Empieza por ahí.',
    shape: 'Salto pregunta la distancia. Contorno, solo la dirección.',
    colour:
      'En Acordes suena uno; en Cadencia, varios seguidos. La mesa usa una de las canciones de ejemplo.',
    time: 'En Cuadrícula solo escuchas. Pulso y Partitura piden tus toques.',
    wild: 'Las canciones de ejemplo, analizadas: en qué notas cae tu voz.',
  }),

  // ── Tap, or sing or play ──
  answerBy: 'Cómo responder',
  takeVoice: select({
    one: 'En {drills} puedes usar tu voz.',
    more: 'En {drills} puedes usar tu voz.',
  }),
  stayTapped: select({
    one: '{drills} se responde en pantalla.',
    more: '{drills} se responden en pantalla.',
  }),

  // ── The rows ──
  instruments: 'Instrumentos',
  task: select({
    hairline: 'Qué sonido es más agudo',
    'beat-hunt': 'En qué par hay batimientos',
    home: 'Di el grado',
    gravity: 'Cualquiera de las doce notas, sobre una tonalidad',
    'the-pull': 'Qué nota tira con más fuerza',
    cadence: 'Di la progresión',
    bassline: 'Repite las fundamentales en orden',
    'the-grid': 'Qué clic va a destiempo',
    drift: 'Si el tempo se mantiene, sube o baja',
    pulse: 'Repite el ritmo',
    chart: 'Toca a primera vista un compás escrito',
    subdivide: 'Di qué compás es',
    leap: 'Di el intervalo',
    contour: 'Si sube, baja o sigue igual',
    echo: 'Repite la frase',
    span: 'Cuántas notas recuerdas',
    stack: 'Di de qué tipo es el acorde',
    'desk-colour': 'La mesa de mezclas, con tus canciones',
  }),
  sungTask: select({
    echo: 'Repite la frase cantando',
    home: 'Canta el grado',
  }),
  // `{task}` opens with a capital, so it stands in a sentence of its own.
  rowStarts: 'Empezar {drill}. {task}. {reading}.',
  rowStartsSung: 'Empezar {drill}, cantando. {task}. {reading}.',
  rowSays: select({
    rating: 'Índice {reading}',
    ratingSettling: 'Índice {reading}, en ajuste',
    readingSettling: '{reading}, en ajuste',
  }),

  // ── The Field Book, on Wild's sheet ──
  noSongs: 'Aún no hay canciones.',
  openKaraoke: 'Abrir la sala Karaoke',
  yourSongs: 'Tus canciones',
} satisfies Translation<StationSheetMessages>)
