// ============================================================
// The six stations, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Beside a reading, `il risultato`, stands `sigillato`; `parziale` stands
// beside a reading and a rating, `la valutazione`, alike. On a tile of its
// station a drill's name has no quotation marks.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarStationsMessages } from './stations.messages'

export const MESSAGES = registerCatalog('i18n:ear-stations.it', {
  // ── A card's title and its cast ──
  wild: 'Canzoni',
  cast: plural({
    one: '{lead} +{n}',
    many: '{lead} +{n}',
    other: '{lead} +{n}',
  }),
  fieldBook: 'Taccuino',

  // ── Beside the number ──
  sealed: 'sigillato',
  practice: 'pratica',
  settling: 'parziale',
  fromDrill: 'con {drill}',
  fromDrills: plural({
    one: 'con {n}\u00a0prova',
    many: 'con {n}\u00a0di prove',
    other: 'con {n}\u00a0prove',
  }),
  fromFieldBook: 'Taccuino',

  // ── In the number's place, before there is one ──
  unmeasured: 'Nessun risultato',

  // ── Under the number: which way is better ──
  lowerIsFiner: 'più\u00a0piccolo, più\u00a0fine',
  higherIsStronger: 'più\u00a0alta, più\u00a0sicura',
  // Said of the station's drills. `valutazione per canzone` is wider than the
  // card.
  ratedPerSong: 'valutazione a\u00a0canzone',

  // ── Wild, before it has a number ──
  noSongs: 'Nessuna canzone',
  songsRead: plural({
    one: '{n}\u00a0analizzata',
    many: '{n}\u00a0analizzate',
    other: '{n}\u00a0analizzate',
  }),

  // ── Where the number comes from, on its own ──
  drills: plural({
    one: '{n}\u00a0prova',
    many: '{n}\u00a0di prove',
    other: '{n}\u00a0prove',
  }),
  theFieldBook: 'il taccuino',
} satisfies Translation<EarStationsMessages>)
