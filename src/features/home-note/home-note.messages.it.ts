// ============================================================
// Home note, in Italian (it-IT): the room, its lamps and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HomeNoteMessages } from './home-note.messages'

export const MESSAGES = registerCatalog('i18n:home-note.it', {
  // ── The mic, by its name to a screen reader ──
  start: 'Inizia: ascolta la band, poi canta la nota di casa',
  listenBand: 'Ascolta la band. Tocca per interrompere',
  nextKey: 'Arriva la prossima tonalità. Tocca per interrompere',

  // ── The chip over the stage ──
  keyOf: plural({
    one: 'Tonalità {index} di\u00a0{n}',
    many: 'Tonalità {index} di\u00a0{n}',
    other: 'Tonalità {index} di\u00a0{n}',
  }),
  home: 'Casa:\u00a0{note}',
  homeWas: 'La nota di casa era\u00a0{note}',

  // ── The chords' lamps, under the chip, to a screen reader ──
  chordsSaid: 'Gli accordi della band: {chords}',
  // Each state goes on from `… grado`, and `già suonato` agrees with it.
  chordLamp: '{chord} {state}',
  chord: select({
    I: 'primo grado',
    IV: 'quarto grado',
    V: 'quinto grado',
  }),
  chordState: select({
    toCome: 'in arrivo',
    playing: 'in corso',
    played: 'già suonato',
  }),

  // ── What a screen reader hears, from the room's one live region ──
  bandSaid: plural({
    one: 'Tonalità {index} di {n}. Ascolta la band.',
    many: 'Tonalità {index} di {n}. Ascolta la band.',
    other: 'Tonalità {index} di {n}. Ascolta la band.',
  }),
  singSaid: 'Tocca a te. Canta la nota di casa.',
  foundLine: plural({
    one: 'Trovate: {found} su {n}',
    many: 'Trovate: {found} su {n}',
    other: 'Trovate: {found} su {n}',
  }),

  hearAgain: 'Riascolta la\u00a0band',

  // ── The result ──
  foundOf: plural({
    one: '{found}\u00a0su\u00a0{n}',
    many: '{found}\u00a0su\u00a0{n}',
    other: '{found}\u00a0su\u00a0{n}',
  }),
  detail: 'Trovate in\u00a0{seconds}\u00a0s in\u00a0media',
  foundAt: 'Tonalità trovate, livello\u00a0{level}',
  keysSaid:
    'Le tonalità della sessione. Toccane una per riascoltare l’introduzione e la nota di casa',
  keySaid: select({
    found: 'Tonalità {index}, nota di casa {note}, trovata. Riascoltala',
    missed: 'Tonalità {index}, nota di casa {note}, mancata. Riascoltala',
  }),
  sharpNote: '{letter} diesis {octave}',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Quattro accordi, poi Merc canta la nota di casa. Ripetila cantando, in qualsiasi ottava: hai del margine intorno alla\u00a0nota.',
  levelSinger:
    'Tre accordi che tendono verso casa, poi tocca a te. Nessuno canta la nota prima\u00a0di\u00a0te.',
  levelProfessional:
    'Solo due accordi, e meno margine intorno alla nota di\u00a0casa.',
} satisfies Translation<HomeNoteMessages>)
