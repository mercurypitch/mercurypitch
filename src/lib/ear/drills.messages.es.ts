// ============================================================
// The Ear Lab's catalogue, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The faculties are the glossary's stations and the drills its Ear Lab
// drills (sections 3.4 and 3.6).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarDrillsMessages } from './drills.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-drills.es',
  {
    // ── The faculties ──
    facultyResolution: 'Resolución',
    facultyFunction: 'Función',
    facultyShape: 'Forma',
    facultyColor: 'Color',
    facultyTime: 'Ritmo',

    // ── The drills ──
    hairline: 'Por un pelo',
    beatHunt: 'Batimientos',
    theGrid: 'Cuadrícula',
    drift: 'Deriva',
    color: 'Color',
    span: 'Memoria',
    home: 'Casa',
    gravity: 'Gravedad',
    thePull: 'Atracción',
    echo: 'Eco',
    contour: 'Contorno',
    leap: 'Salto',
    stack: 'Acordes',
    cadence: 'Cadencia',
    bassline: 'Línea de bajo',
    pulse: 'Pulso',
    theChart: 'Partitura',
    subdivide: 'Subdivisión',

    // ── A reading's unit, short ──
    shortCents: '¢',
    shortMilliseconds: 'ms',
    shortTempo: '%',
    shortDecibels: 'dB',
    shortNotes: 'notas',

    // ── The same units in full ──
    unitCents: 'cents',
    unitCentsDetune: 'cents de desafinación',
    unitMilliseconds: 'milisegundos',
    unitTempo: '% del tempo',
    unitBoost: 'dB de realce',
    unitNotesHeld: 'notas recordadas',
  } satisfies Translation<EarDrillsMessages>,
  {
    sameAsEnglish: [
      'facultyColor',
      'color',
      'shortMilliseconds',
      'shortDecibels',
      'unitCents',
    ],
  },
)
