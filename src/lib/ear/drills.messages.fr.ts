// ============================================================
// The Ear Lab's catalogue, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The faculties are the glossary's stations and the drills its Ear Lab
// drills (sections 3.4 and 3.6).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarDrillsMessages } from './drills.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-drills.fr',
  {
    // ── The faculties ──
    facultyResolution: 'Finesse',
    facultyFunction: 'Fonction',
    facultyShape: 'Mélodie',
    facultyColor: 'Couleur',
    facultyTime: 'Rythme',

    // ── The drills ──
    hairline: 'D’un cheveu',
    beatHunt: 'Battements',
    theGrid: 'Grille',
    drift: 'Dérive',
    color: 'Couleur',
    span: 'Mémoire',
    home: 'Maison',
    gravity: 'Gravité',
    thePull: 'Attraction',
    echo: 'Écho',
    contour: 'Contour',
    leap: 'Saut',
    stack: 'Accords',
    cadence: 'Cadence',
    bassline: 'Ligne de basse',
    pulse: 'Pulsation',
    theChart: 'Déchiffrage',
    subdivide: 'Métrique',

    // ── A reading's unit, short ──
    shortCents: '¢',
    shortMilliseconds: 'ms',
    shortTempo: '%',
    shortDecibels: 'dB',
    shortNotes: 'notes',

    // ── The same units in full ──
    unitCents: 'cents',
    unitCentsDetune: 'cents d’écart',
    unitMilliseconds: 'millisecondes',
    unitTempo: '% du tempo',
    unitBoost: 'dB d’accentuation',
    unitNotesHeld: 'notes en mémoire',
  } satisfies Translation<EarDrillsMessages>,
  {
    sameAsEnglish: [
      'contour',
      'cadence',
      'shortMilliseconds',
      'shortDecibels',
      'shortNotes',
      'unitCents',
    ],
  },
)
