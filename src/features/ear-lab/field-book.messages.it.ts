// ============================================================
// The Field Book's page, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
//   una nota lunga    a note the voice lands on. Without its adjective every
//                     note of the song would count
//   un movimento      of the chords' root. A tile has no room for the whole
//                     name, and the drill's name over it says the rest

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FieldBookMessages } from './field-book.messages'

export const MESSAGES = registerCatalog('i18n:ear-field-book.it', {
  // ── The page's head ──
  name: 'Taccuino',
  underTitle: 'il taccuino',
  key: 'Tonalità',
  keyReading: 'analisi in corso',

  // ── What Merc says of the song ──
  noSong:
    'Nessuna canzone è aperta. Scegline una nel taccuino, sul banco di lavoro.',
  opening: 'Apertura della canzone…',
  reading: 'Analisi della canzone: {step} · {pct}%',
  found: '{key}: {landings}, {phrases} e {rootMotions}.',
  read: 'Canzone analizzata.',

  // ── The three drills' tiles ──
  landingsTile: plural({
    one: '{n}\u00a0nota lunga · {rating}',
    many: '{n}\u00a0di note lunghe · {rating}',
    other: '{n}\u00a0note lunghe · {rating}',
  }),
  phrasesTile: plural({
    one: '{n}\u00a0frase · {rating}',
    many: '{n}\u00a0di frasi · {rating}',
    other: '{n}\u00a0frasi · {rating}',
  }),
  rootMotionsTile: plural({
    one: '{n}\u00a0movimento · {rating}',
    many: '{n}\u00a0di movimenti · {rating}',
    other: '{n}\u00a0movimenti · {rating}',
  }),
  noneTile: 'niente qui · {rating}',
  unreadTile: 'dopo l’analisi della canzone',
  rated: 'valutazione {rating}',
  unrated: 'non valutata',
} satisfies Translation<FieldBookMessages>)
