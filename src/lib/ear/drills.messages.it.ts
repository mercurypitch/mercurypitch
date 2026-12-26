// ============================================================
// The Ear Lab's catalogue, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The faculties and the drills stand here as a card and a row show them; inside
// a sentence each is in quotation marks.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarDrillsMessages } from './drills.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-drills.it',
  {
    // ── The faculties ──
    facultyResolution: 'Finezza',
    facultyFunction: 'Funzione',
    facultyShape: 'Melodia',
    facultyColor: 'Colore',
    facultyTime: 'Ritmo',

    // ── The drills ──
    hairline: 'Per un pelo',
    beatHunt: 'Battimenti',
    theGrid: 'Griglia',
    drift: 'Deriva',
    color: 'Colore',
    span: 'Memoria',
    home: 'Casa',
    gravity: 'Gravità',
    thePull: 'Attrazione',
    echo: 'Eco',
    contour: 'Su o giù',
    leap: 'Salto',
    stack: 'Accordi',
    cadence: 'Cadenza',
    bassline: 'Linea di basso',
    pulse: 'Pulsazione',
    theChart: 'A prima vista',
    subdivide: 'Suddivisione',

    // ── A reading's unit, short ──
    shortCents: '¢',
    shortMilliseconds: 'ms',
    shortTempo: '%',
    shortDecibels: 'dB',
    shortNotes: 'note',

    // ── The same units in full ──
    unitCents: 'cent',
    unitCentsDetune: 'cent di distanza',
    unitMilliseconds: 'millisecondi',
    unitTempo: '% di deriva',
    unitBoost: 'dB di enfasi',
    unitNotesHeld: 'note ricordate',
  } satisfies Translation<EarDrillsMessages>,
  { sameAsEnglish: ['shortMilliseconds', 'shortDecibels'] },
)
