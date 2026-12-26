// ============================================================
// First note, in Spanish (es-ES): the room, its result and its levels
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md):
// the singer on the recording is `la voz`, a place to come in is an
// `entrada`, and coming in under or over the note is `por debajo` or `por
// encima`. "Duplicar Pantalla" and "Centro de Control" are the names an
// iPhone set to Spanish shows.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteMessages } from './first-note.messages'

export const MESSAGES = registerCatalog('i18n:first-note.es', {
  // ── The mic, by its name to a screen reader ──
  start: 'Empezar: escucha a la banda y entra en la primera nota de la voz',
  opening: 'Abriendo el micrófono',
  band: 'Escucha a la banda. Toca para parar',
  next: 'Ya viene la siguiente entrada. Toca para parar',

  // ── The chip over the stage ──
  entryOf: plural({
    one: 'Entrada {index} de {n}',
    many: 'Entrada {index} de {n}',
    other: 'Entrada {index} de {n}',
  }),
  yourTurn: 'Tu turno',
  onTheNote: 'En la nota',
  cameInLow: 'Has entrado por debajo',
  cameInHigh: 'Has entrado por encima',
  firstNote: 'Primera nota: {note}',
  itWas: 'Era un {note}',

  // ── What a screen reader hears, from the room's one live region ──
  bandSaid: plural({
    one: 'Entrada {index} de {n}: {title}. Escucha a la banda.',
    many: 'Entrada {index} de {n}: {title}. Escucha a la banda.',
    other: 'Entrada {index} de {n}: {title}. Escucha a la banda.',
  }),
  bandSaidWords: plural({
    one: 'Entrada {index} de {n}: {title}. Escucha a la banda. Tu frase: {words}',
    many: 'Entrada {index} de {n}: {title}. Escucha a la banda. Tu frase: {words}',
    other:
      'Entrada {index} de {n}: {title}. Escucha a la banda. Tu frase: {words}',
  }),
  singSaid: 'Canta la primera nota.',

  // ── The stage ──
  yourLine: 'Tu frase',
  changeSongs: 'Cambiar las canciones',
  hearAgain: 'Escuchar otra vez a la banda',
  singOnInKaraoke: 'Seguir en Karaoke',

  // ── The result ──
  onNoteOf: plural({
    one: '{onNote} de {n}',
    many: '{onNote} de {n}',
    other: '{onNote} de {n}',
  }),
  onNoteDetail: 'Entradas en la nota',
  onNoteLine: plural({
    one: '{onNote} de {n} en la nota',
    many: '{onNote} de {n} en la nota',
    other: '{onNote} de {n} en la nota',
  }),
  onNoteSaid: plural({
    one: '{onNote} de {n} entrada en la nota',
    many: '{onNote} de {n} de entradas en la nota',
    other: '{onNote} de {n} entradas en la nota',
  }),
  // The notes found (`halladas`, a feminine noun's).
  allFound: plural({
    one: '{n} hallada',
    many: 'Las {n}, halladas',
    other: 'Las {n}, halladas',
  }),
  allFoundAt: plural({
    one: '{n} hallada, en {level}',
    many: 'Las {n}, halladas en {level}',
    other: 'Las {n}, halladas en {level}',
  }),
  someFound: plural({
    one: '{found} de {n} hallada',
    many: '{found} de {n} halladas',
    other: '{found} de {n} halladas',
  }),
  someFoundAt: plural({
    one: '{found} de {n} hallada, en {level}',
    many: '{found} de {n} halladas, en {level}',
    other: '{found} de {n} halladas, en {level}',
  }),
  bySong: 'Por canción',
  singOn: 'Cantar',
  // It opens with the words on the button, so voice control can say them.
  singOnLabel: 'Cantar {title} en Karaoke, desde donde has entrado',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'La línea muestra desde el principio dónde está la nota. Entra y desliza la voz hasta ella, con margen alrededor de la nota.',
  levelSinger:
    'Entra de oído. La línea aparece cuando has entrado, para que encuentres la nota.',
  levelProfessional:
    'Sin línea hasta que llegues a la nota, y con menos margen alrededor.',

  airPlay:
    'Por AirPlay, esta sala no suena. Duplicar Pantalla lleva su sonido: abre el Centro de Control, toca Duplicar Pantalla y elige tu televisor.',
} satisfies Translation<FirstNoteMessages>)
