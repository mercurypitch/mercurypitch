// ============================================================
// The plate a run ends on, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarPlateMessages } from './plate.messages'

export const MESSAGES = registerCatalog('i18n:ear-plate.hr', {
  // ── The head: what the number is ──
  reading: 'Očitanje',
  stopped: 'Prekinuto',
  practice: 'Vježbanje',
  sealedReading: 'Zapečaćeno očitanje',

  // ── The badge beside it: what the run was ──
  run: select({
    sealed: 'Zapečaćena\u00a0kalibracija',
    short: 'Okvirno · kratki\u00a0krug',
    provisional: 'Vježbanje · okvirno',
    practice: 'Vježbanje',
    today: 'Današnji kratki\u00a0krug',
    rated: 'Krug za\u00a0rejting',
    pair: 'Ne\u00a0mijenja rejting',
  }),

  // ── Under the number ──
  higherIsSurer: 'veći\u00a0broj, sigurniji\u00a0sluh',
  ofRounds: plural({ one: 'od {n}', few: 'od {n}', other: 'od {n}' }),
  against: '„{first}” i „{second}”',
  facultySealed: '{faculty}, zapečaćeno: {reading}',
  tracks: 'Mjerenja {tracks}',

  // ── The run's answers, a dot each ──
  roundByRound: 'Pitanje po pitanje',
  dot: select({
    right: '{round}: točno',
    skipped: '{round}: preskočeno',
    missed: '{round}: netočno',
  }),

  // ── Where it slipped ──
  whereItSlipped: 'Gdje je\u00a0zapelo',
  heardAs: '{expected} zvuči kao {answered}',

  // ── Lines under the number ──
  stoppedEarly:
    'Krug je prekinut prije prvog odgovora. Ništa nije\u00a0zabilježeno.',
  settling: plural({
    one: 'Okvirno: rejting se ustaljuje nakon još {n}\u00a0odgovora',
    few: 'Okvirno: rejting se ustaljuje nakon još {n}\u00a0odgovora',
    other: 'Okvirno: rejting se ustaljuje nakon još {n}\u00a0odgovora',
  }),
  settlingCalls: plural({
    one: 'Okvirno: rejting se ustaljuje nakon još {n}\u00a0ritma',
    few: 'Okvirno: rejting se ustaljuje nakon još {n}\u00a0ritma',
    other: 'Okvirno: rejting se ustaljuje nakon još {n}\u00a0ritmova',
  }),
  settlingCharts: plural({
    one: 'Okvirno: rejting se ustaljuje nakon još {n}\u00a0takta',
    few: 'Okvirno: rejting se ustaljuje nakon još {n}\u00a0takta',
    other: 'Okvirno: rejting se ustaljuje nakon još {n}\u00a0taktova',
  }),

  // ── What next: the buttons under the plate ──
  // `Sljedeća` is the next `vježba`.
  nextForToday: 'Sljedeća za\u00a0danas: {drill}',
  seeTheDay: 'Pogledaj svoj\u00a0dan',
  runAgain: 'Ponovi krug',
  calibrateName: 'Kalibriraj: zapečaćen krug, oko 50\u00a0pitanja',
  whatIndexCounts: 'Što mjeri Mercury\u00a0Index',
  doneBack: select({
    today: 'Gotovo, natrag na karticu „Danas”',
    station: 'Gotovo, natrag na postaju',
    bench: 'Gotovo, natrag na radni stol',
  }),
} satisfies Translation<EarPlateMessages>)
