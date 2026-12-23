// ============================================================
// Home note, in Spanish (es-ES): the room, its lamps and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Home is `casa` before a note's name and `la nota casa` in a sentence. A
// key is feminine (`la tonalidad`), so it is `hallada`. A no-break space
// stands between the seconds and their unit.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HomeNoteMessages } from './home-note.messages'

export const MESSAGES = registerCatalog('i18n:home-note.es', {
  // ── The mic, by its name to a screen reader ──
  start: 'Empezar: escucha a la banda y luego canta la nota casa',
  listenBand: 'Escucha a la banda. Toca para parar',
  nextKey: 'Ya viene la siguiente tonalidad. Toca para parar',

  // ── The chip over the stage ──
  keyOf: plural({
    one: 'Tonalidad {index} de {n}',
    many: 'Tonalidad {index} de {n}',
    other: 'Tonalidad {index} de {n}',
  }),
  home: 'Casa: {note}',
  homeWas: 'La nota casa era {note}',

  // ── The chords' lamps, under the chip, to a screen reader ──
  chordsSaid: 'Los acordes de la banda: {chords}',
  chordLamp: '{chord} {state}',
  chord: select({
    I: 'el primer grado',
    IV: 'el cuarto grado',
    V: 'el quinto grado',
  }),
  chordState: select({
    toCome: 'por sonar',
    playing: 'sonando',
    played: 'ya tocado',
  }),

  // ── What a screen reader hears, from the room's one live region ──
  bandSaid: plural({
    one: 'Tonalidad {index} de {n}. Escucha a la banda.',
    many: 'Tonalidad {index} de {n}. Escucha a la banda.',
    other: 'Tonalidad {index} de {n}. Escucha a la banda.',
  }),
  singSaid: 'Tu turno. Canta la nota casa.',
  foundLine: plural({
    one: '{found} de {n} hallada',
    many: '{found} de {n} halladas',
    other: '{found} de {n} halladas',
  }),

  hearAgain: 'Escuchar otra vez a la banda',

  // ── The result ──
  foundOf: plural({
    one: '{found} de {n}',
    many: '{found} de {n}',
    other: '{found} de {n}',
  }),
  detail: 'Halladas en {seconds}\u00a0s de media',
  foundAt: 'Tonalidades halladas en {level}',
  keysSaid:
    'Las tonalidades de la ronda. Toca una para volver a escuchar su introducción y su nota casa',
  keySaid: select({
    found: 'Tonalidad {index}, nota casa {note}, hallada. Volver a escucharla',
    missed:
      'Tonalidad {index}, nota casa {note}, no hallada. Volver a escucharla',
  }),
  sharpNote: '{letter} sostenido {octave}',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Cuatro acordes y luego Merc canta la nota casa. Repítela en cualquier octava, con margen alrededor de la nota.',
  levelSinger:
    'Tres acordes que tiran hacia la nota casa y luego es tu turno. Nadie la canta antes.',
  levelProfessional:
    'Solo dos acordes, y menos margen alrededor de la nota casa.',
} satisfies Translation<HomeNoteMessages>)
