// ============================================================
// The Ear Lab's catalogue, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The faculties are the glossary's stations and the drills its Ear Lab
// drills (sections 3.4 and 3.6).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarDrillsMessages } from './drills.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-drills.de',
  {
    // ── The faculties ──
    facultyResolution: 'Feingehör',
    facultyFunction: 'Funktion',
    facultyShape: 'Melodie',
    facultyColor: 'Klangfarbe',
    facultyTime: 'Rhythmus',

    // ── The drills ──
    hairline: 'Haarscharf',
    beatHunt: 'Schwebungen',
    theGrid: 'Raster',
    drift: 'Drift',
    color: 'Klangfarbe',
    span: 'Merkspanne',
    home: 'Zuhause',
    gravity: 'Kraftfeld',
    thePull: 'Strebetöne',
    echo: 'Echo',
    contour: 'Kontur',
    leap: 'Sprung',
    stack: 'Akkorde',
    cadence: 'Kadenz',
    bassline: 'Basslinie',
    pulse: 'Puls',
    theChart: 'Vom Blatt',
    subdivide: 'Taktart',

    // ── A reading's unit, short ──
    shortCents: '¢',
    shortMilliseconds: 'ms',
    shortTempo: '%',
    shortDecibels: 'dB',
    shortNotes: 'Töne',

    // ── The same units in full ──
    unitCents: 'Cent',
    unitCentsDetune: 'Cent Verstimmung',
    unitMilliseconds: 'Millisekunden',
    unitTempo: '% des Tempos',
    unitBoost: 'dB Anhebung',
    unitNotesHeld: 'Töne behalten',
  } satisfies Translation<EarDrillsMessages>,
  {
    sameAsEnglish: ['drift', 'echo', 'shortMilliseconds', 'shortDecibels'],
  },
)
