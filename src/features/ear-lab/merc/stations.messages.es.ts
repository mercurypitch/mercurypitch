// ============================================================
// The six stations, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// What a calibration gives is a `lectura`, so `sellada` agrees with it. The
// station Wild asks about songs, and its name says so: `Canciones`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarStationsMessages } from './stations.messages'

export const MESSAGES = registerCatalog('i18n:ear-stations.es', {
  // ── A card's title and its cast ──
  wild: 'Canciones',
  // A narrow card breaks the line before the plus, so the count keeps it.
  cast: plural({
    one: '{lead} +\u00a0{n}',
    many: '{lead} +\u00a0{n}',
    other: '{lead} +\u00a0{n}',
  }),
  fieldBook: 'Cuaderno',

  // ── Beside the number ──
  sealed: 'sellada',
  practice: 'práctica',
  settling: 'en ajuste',
  fromDrill: 'de {drill}',
  fromDrills: plural({
    one: 'de {n} prueba',
    many: 'de {n} de pruebas',
    other: 'de {n} pruebas',
  }),
  fromFieldBook: 'Cuaderno',

  // ── In the number's place, before there is one ──
  unmeasured: 'Sin medir',

  // ── Under the number: which way is better ──
  lowerIsFiner: 'más bajo, más fino',
  higherIsStronger: 'más alto, mejor oído',
  ratedPerSong: 'índice por canción',

  // ── Wild, before it has a number ──
  noSongs: 'Aún no hay canciones',
  // The card has 20 characters, so the form for a million leaves its `de` out.
  songsRead: plural({
    one: '{n} canción leída',
    many: '{n} canciones leídas',
    other: '{n} canciones leídas',
  }),

  // ── Where the number comes from, on its own ──
  drills: plural({
    one: '{n} prueba',
    many: '{n} de pruebas',
    other: '{n} pruebas',
  }),
  theFieldBook: 'el cuaderno de campo',
} satisfies Translation<EarStationsMessages>)
