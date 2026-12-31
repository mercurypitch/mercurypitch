// ============================================================
// The mixing desk's words, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). What
// a fault is stands in brackets, as after a band: these lines come behind a
// colon, and one line has one.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarDeskMessages } from './desk.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk.hr', {
  // ── The six bands ──
  bandWord: select({
    b125: 'basovi',
    b250: 'niske sredine',
    b500: 'sredine',
    b1k: 'visoke sredine',
    b2k: 'prezentnost',
    b4k: 'visine',
  }),

  // ── The six faults ──
  fault: select({
    mud: 'Mutno',
    box: 'Kutijasto',
    harsh: 'Oštro',
    sibilance: 'Sibilanti',
    pumping: 'Pumpanje',
    narrow: 'Usko',
  }),
  // After `zvuči kao`, so the box is `kutijast zvuk` here.
  faultInLine: select({
    mud: 'mutan zvuk',
    box: 'kutijast zvuk',
    harsh: 'oštar zvuk',
    sibilance: 'previše sibilanata',
    pumping: 'pumpanje kompresora',
    narrow: 'uzak miks',
  }),
  faultTold: select({
    mud: 'Mutno (previše energije oko 250\u00a0Hz)',
    box: 'Kutijasto (grba oko 500\u00a0Hz)',
    harsh: 'Oštro (vrh na 3\u00a0kHz)',
    sibilance: 'Sibilanti (pojačane visine iznad 8\u00a0kHz)',
    pumping: 'Pumpanje (kompresor diše u\u00a0ritmu)',
    narrow: 'Usko (stereo skupljen prema\u00a0sredini)',
  }),
  faultToldInLine: select({
    mud: 'mutan zvuk, previše energije oko 250\u00a0Hz',
    box: 'zvuk kao iz kutije, grba oko 500\u00a0Hz',
    harsh: 'oštar zvuk, vrh na 3\u00a0kHz',
    sibilance: 'previše sibilanata, pojačane visine iznad 8\u00a0kHz',
    pumping: 'pumpanje, kompresor diše u\u00a0ritmu',
    narrow: 'uzak miks, stereo skupljen prema\u00a0sredini',
  }),

  // ── The drills ──
  weight: 'Basovi',
  critique: 'Nađi grešku',

  // ── Weight's reading, its unit in full ──
  unitShelf: 'dB pojačanja',
} satisfies Translation<EarDeskMessages>)
