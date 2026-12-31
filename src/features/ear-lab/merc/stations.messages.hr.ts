// ============================================================
// The six stations, a card each, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarStationsMessages } from './stations.messages'

export const MESSAGES = registerCatalog('i18n:ear-stations.hr', {
  // ── A card's title and its cast ──
  wild: 'Pjesme',
  cast: plural({
    one: '{lead} +{n}',
    few: '{lead} +{n}',
    other: '{lead} +{n}',
  }),
  fieldBook: 'Bilježnica',

  // ── Beside the number ──
  // For `očitanje`, the reading. On a phone 360 px wide it goes on to a line
  // of its own under the number, as the longer drills' names do.
  sealed: 'zapečaćeno',
  practice: 'vježbanje',
  settling: 'okvirno',
  fromDrill: 'vježba {drill}',
  fromDrills: plural({
    one: 'iz {n}\u00a0vježbe',
    few: 'iz {n}\u00a0vježbe',
    other: 'iz {n}\u00a0vježbi',
  }),
  fromFieldBook: 'Bilježnica',

  // ── In the number's place, before there is one ──
  unmeasured: 'Bez\u00a0očitanja',

  // ── Under the number: which way is better ──
  // Held, so that a narrow card breaks them after the comma.
  lowerIsFiner: 'manji\u00a0broj, finiji\u00a0sluh',
  higherIsStronger: 'veći\u00a0broj, sigurniji\u00a0sluh',
  ratedPerSong: 'rejting po\u00a0pjesmi',

  // ── Wild, before it has a number ──
  noSongs: 'Još nema\u00a0pjesama',
  // For `pjesma`, the card's title.
  songsRead: plural({
    one: '{n}\u00a0analizirana',
    few: '{n}\u00a0analizirane',
    other: '{n}\u00a0analiziranih',
  }),

  // ── Where the number comes from, on its own ──
  drills: plural({
    one: '{n}\u00a0vježba',
    few: '{n}\u00a0vježbe',
    other: '{n}\u00a0vježbi',
  }),
  theFieldBook: 'bilježnica',
} satisfies Translation<EarStationsMessages>)
