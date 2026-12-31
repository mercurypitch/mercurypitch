// ============================================================
// The rooms' pictures, in Croatian (hr-HR): choosing the one behind the
// singer
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
//
// The line under a name is a caption with no verb. Each keeps to its two
// rows on a phone 320 px wide, 149 px each: a third would be cut off.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { RoomPicturesMessages } from './room-pictures.messages'

export const MESSAGES = registerCatalog('i18n:room-pictures.hr', {
  choose: select({
    karaoke: 'Odaberi svoju pozornicu za karaoke',
    ear: 'Odaberi svoju sobu za Ear\u00a0Lab',
    sing: 'Odaberi svoju sobu za pjevanje',
    piano: 'Odaberi svoju sobu za klavir',
    guitar: 'Odaberi svoju sobu za gitaru',
  }),
  available: 'Dostupne pozadine',

  // ── On a card ──
  // It agrees with `pozadina`, and with `soba` and `pozornica`.
  selected: 'Odabrana',
  line: select({
    'karaoke-theatre': 'Pozornica iz\u00a0aplikacije',
    'karaoke-tokyo-cyber': 'Neon mokar od kiše, tri kata iznad\u00a0ulice',
    'karaoke-broadway-theater':
      'Pozlaćeni portal pozornice i prazno\u00a0gledalište',
    // The bench is the Ear Lab's own word, `radni stol`.
    'ear-regulator-room':
      'Urarnica nakon zatvaranja, jedna lampa na radnom\u00a0stolu',
    'ear-glasshouse-bench':
      'Isti radni stol, jutro u viktorijanskom\u00a0stakleniku',
    'sing-retro-analog-studio':
      'Režija u orahovini, mikseta pod visećom\u00a0lampom',
    'sing-rehearsal-attic':
      'Hrastove grede, pijanino i jedna mjedena lampa u\u00a0noći',
    'sing-choir-room':
      'Prazni praktikabli nakon probe, lampa uz notni\u00a0stalak',
    // `Plavi sat` alone is also a blue clock.
    'piano-afterglow': 'Svjetlo plavog sata oko koncertnog\u00a0klavira',
    'piano-morning-conservatory':
      'Toplo dnevno svjetlo za vježbanje bez\u00a0žurbe',
    'piano-nocturne-studio': 'Studio boje noći za tiho večernje\u00a0vježbanje',
    'piano-brick-practice-loft':
      'Prostran loft za probe, cigla toplih\u00a0boja',
    'piano-quiet-music-library':
      'Vježbaonica puna knjiga, u mekom večernjem\u00a0svjetlu',
    'piano-ambient-led-studio': 'Mračan studio u sporim prijelazima\u00a0boja',
    'velvet-rehearsal': 'Lampe boje jantara, navučene\u00a0zavjese',
    'valve-corner': 'Topao sjaj cijevnog pojačala, dvije\u00a0gitare',
    'blue-hour-roof': 'Sumrak nad gradom, pod vedrim\u00a0nebom',
    'daylight-loft': 'Prozori puni svjetla, goli\u00a0pod',
    'guitar-midnight-canyon':
      'Pustinjske stijene, jedno pojačalo i\u00a0noćno\u00a0nebo',
  }),
  included: 'Dolazi uz\u00a0aplikaciju',

  // ── After a press on a card ──
  preparingStage: 'Priprema tvoje\u00a0pozornice…',
  preparingRoom: 'Priprema tvoje\u00a0sobe…',
  notSelected: 'Pozadina se nije promijenila. Pokušaj\u00a0ponovo.',
} satisfies Translation<RoomPicturesMessages>)
