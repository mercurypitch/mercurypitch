// ============================================================
// The Ear Lab's drills and their units, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// unit stands behind a figure of any size, often a decimal, so none here has
// an ending that the figure would change: `9,4 ¢ razlike`, `5 u nizu` (it is
// `3 tona`, and `5 tonova`).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarDrillsMessages } from './drills.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-drills.hr',
  {
    // ── The faculties ──
    facultyResolution: 'Sitne razlike',
    facultyFunction: 'Funkcija',
    facultyShape: 'Melodija',
    facultyColor: 'Boja zvuka',
    facultyTime: 'Ritam',

    // ── The drills ──
    hairline: 'Za dlaku',
    beatHunt: 'Treperenje',
    theGrid: 'Rešetka',
    drift: 'Tempo',
    color: 'Boja',
    span: 'Pamćenje',
    home: 'Dom',
    gravity: 'Gravitacija',
    thePull: 'Težnja',
    echo: 'Jeka',
    contour: 'Gore ili dolje',
    leap: 'Skok',
    stack: 'Akordi',
    cadence: 'Kadenca',
    bassline: 'Linija basa',
    pulse: 'Puls',
    theChart: 'Iz nota',
    subdivide: 'Podjela',

    // ── A reading's unit, short ──
    shortCents: '¢',
    shortMilliseconds: 'ms',
    shortTempo: '%',
    shortDecibels: 'dB',
    shortNotes: 'u\u00a0frazi',

    // ── The same units in full ──
    unitCents: '¢ razlike',
    unitCentsDetune: '¢ razlike',
    unitMilliseconds: 'ms odstupanja',
    unitTempo: '% tempa',
    unitBoost: 'dB pojačanja',
    unitNotesHeld: 'u\u00a0frazi, napamet',
  } satisfies Translation<EarDrillsMessages>,
  { sameAsEnglish: ['shortMilliseconds', 'shortDecibels'] },
)
