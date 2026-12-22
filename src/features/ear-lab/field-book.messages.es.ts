// ============================================================
// The Field Book's page, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// What a song holds: `notas largas` (landings), `frases` and `cambios de
// fundamental` (root motions).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FieldBookMessages } from './field-book.messages'

export const MESSAGES = registerCatalog('i18n:ear-field-book.es', {
  // ── The page's head ──
  name: 'El cuaderno de campo',
  underTitle: 'el cuaderno de campo',
  key: 'Tonalidad',
  keyReading: 'analizando',

  // ── What Merc says of the song ──
  noSong:
    'No hay ninguna canción abierta. Elige una en el cuaderno de campo, desde el banco de trabajo.',
  opening: 'Abriendo la canción…',
  reading: 'Analizando la canción: {step} · {pct}\u00a0%',
  found: '{key}: {landings}, {phrases} y {rootMotions}.',
  read: 'Analizada.',

  // ── The three drills' tiles ──
  // The third says `cambios` alone: it has no room for `de fundamental`, which
  // the timeline over it has (merc/lit/lit-field-book.messages.es.ts).
  landingsTile: plural({
    one: '{n} nota larga · {rating}',
    many: '{n} de notas largas · {rating}',
    other: '{n} notas largas · {rating}',
  }),
  phrasesTile: plural({
    one: '{n} frase · {rating}',
    many: '{n} de frases · {rating}',
    other: '{n} frases · {rating}',
  }),
  rootMotionsTile: plural({
    one: '{n} cambio · {rating}',
    many: '{n} de cambios · {rating}',
    other: '{n} cambios · {rating}',
  }),
  noneTile: 'sin resultados · {rating}',
  unreadTile: 'cuando se analice la canción',
  rated: 'índice {rating}',
  unrated: 'sin índice',
} satisfies Translation<FieldBookMessages>)
