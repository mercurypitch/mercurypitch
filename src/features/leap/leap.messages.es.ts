// ============================================================
// Leap, in Spanish (es-ES): the room, the leap's names and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A leap is `un salto`, so it is `logrado`, and its size feminine (`una
// quinta`). Two of the songs have a name in Spain; the third keeps its own.
// A no-break space stands between the seconds and their unit.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapMessages } from './leap.messages'

export const MESSAGES = registerCatalog('i18n:leap.es', {
  // ── The mic, by its name to a screen reader ──
  start: 'Empezar: escucha la nota de Merc y luego salta',
  listen: 'Escucha a Merc. Toca para parar',
  nextLeap: 'Ya viene el siguiente salto. Toca para parar',

  // ── The chip over the stage ──
  leapOf: plural({
    one: 'Salto {index} de {n}',
    many: 'Salto {index} de {n}',
    other: 'Salto {index} de {n}',
  }),
  landedOn: 'Logrado: {note}',
  itWas: 'Era un {note}',

  // ── A leap's name ──
  size: select({
    'minor-third': 'tercera menor',
    'major-third': 'tercera mayor',
    fourth: 'cuarta',
    fifth: 'quinta',
    'minor-sixth': 'sexta menor',
    sixth: 'sexta',
    'major-sixth': 'sexta mayor',
    octave: 'octava',
  }),
  leap: select({
    'up-a': 'Sube una {size}',
    'up-an': 'Sube una {size}',
    'down-a': 'Baja una {size}',
    'down-an': 'Baja una {size}',
  }),
  leapInLine: select({
    'up-a': 'una {size} arriba',
    'up-an': 'una {size} arriba',
    'down-a': 'una {size} abajo',
    'down-an': 'una {size} abajo',
  }),

  // ── The songs that open on a leap, by its size ──
  songTitle: select({
    fourth: 'Coro nupcial',
    fifth: 'Estrellita, ¿dónde estás?',
    sixth: 'My Bonnie Lies over the Ocean',
  }),
  songShort: select({
    fourth: 'Coro nupcial',
    fifth: 'Estrellita',
    sixth: 'My Bonnie',
  }),

  // ── The leap's lamp, under the chip ──
  lampSaid: 'El salto: {leap}, {state}',
  lampState: select({
    toCome: 'por cantar',
    landed: 'logrado',
    missed: 'no logrado',
  }),

  // ── What a screen reader hears, from the room's one live region ──
  singSaid: 'Tu turno. Canta la nota de Merc y luego salta {leap}.',
  landedLine: plural({
    one: '{landed} de {n} logrado',
    many: '{landed} de {n} logrados',
    other: '{landed} de {n} logrados',
  }),

  hearAgain: 'Escuchar otra vez a Merc',

  // ── The result ──
  landedOf: plural({
    one: '{landed} de {n}',
    many: '{landed} de {n}',
    other: '{landed} de {n}',
  }),
  detail: 'Logrados en {seconds}\u00a0s de media',
  landedAt: 'Saltos logrados en {level}',
  byLeap: 'Por salto',
  tapToHear: 'Toca uno para escucharlo',
  rowCount: plural({
    one: '{landed} de {n}',
    many: '{landed} de {n}',
    other: '{landed} de {n}',
  }),
  rowSaid: plural({
    one: '{leap}, {landed} de {n} logrado. Volver a escucharlo',
    many: '{leap}, {landed} de {n} logrados. Volver a escucharlo',
    other: '{leap}, {landed} de {n} logrados. Volver a escucharlo',
  }),
  rowSaidSong: plural({
    one: '{leap}, «{song}», {landed} de {n} logrado. Volver a escucharlo',
    many: '{leap}, «{song}», {landed} de {n} logrados. Volver a escucharlo',
    other: '{leap}, «{song}», {landed} de {n} logrados. Volver a escucharlo',
  }),

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Cuartas y quintas hacia arriba. Merc canta las dos notas y nombra la canción, y tú las repites.',
  levelSinger:
    'Cuartas, quintas y sextas hacia arriba. Merc canta su nota y nombra la canción; tú encuentras el salto.',
  levelProfessional:
    'De la tercera a la octava, hacia arriba y hacia abajo, con solo el nombre del intervalo y menos margen alrededor de la nota.',
} satisfies Translation<LeapMessages>)
