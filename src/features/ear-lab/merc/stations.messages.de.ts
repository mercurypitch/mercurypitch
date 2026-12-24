// ============================================================
// The six stations, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The station Wild asks about songs, and its name says so: `Songs`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarStationsMessages } from './stations.messages'

export const MESSAGES = registerCatalog('i18n:ear-stations.de', {
  // ── A card's title and its cast ──
  wild: 'Songs',
  // A narrow card breaks the line before the plus, so the count keeps it.
  cast: plural({
    one: '{lead} +\u00a0{n}',
    other: '{lead} +\u00a0{n}',
  }),
  fieldBook: 'Feldbuch',

  // ── Beside the number ──
  sealed: 'versiegelt',
  practice: 'beim Üben',
  settling: 'vorläufig',
  fromDrill: 'aus „{drill}“',
  fromDrills: plural({
    one: 'aus {n} Übung',
    other: 'aus {n} Übungen',
  }),
  fromFieldBook: 'Feldbuch',

  // ── In the number's place, before there is one ──
  unmeasured: 'Nicht gemessen',

  // ── Under the number: which way is better ──
  lowerIsFiner: 'niedriger ist feiner',
  higherIsStronger: 'höher ist besser',
  ratedPerSong: 'Wertung pro Song',

  // ── Wild, before it has a number ──
  noSongs: 'Noch keine Songs',
  songsRead: plural({
    one: '{n} Song analysiert',
    other: '{n} Songs analysiert',
  }),

  // ── Where the number comes from, on its own ──
  drills: plural({ one: '{n} Übung', other: '{n} Übungen' }),
  theFieldBook: 'das Feldbuch',
} satisfies Translation<EarStationsMessages>)
