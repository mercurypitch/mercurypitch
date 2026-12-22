// ============================================================
// The Ear Path, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// An orb is a `luz`. The Column is the glass the seals are marked on, so it is
// `el cristal`, as everywhere else. Regulation, the day's three short runs, is
// `puesta a punto`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarPathMessages } from './path.messages'

export const MESSAGES = registerCatalog('i18n:ear-path.es', {
  // ── The card, on the bench and on the day's close ──
  title: 'El camino del oído',
  count: plural({
    one: '{lit} de {n} encendida',
    many: '{lit} de {n} encendidas',
    other: '{lit} de {n} encendidas',
  }),
  next: 'Lo siguiente en el camino: {orb}.',
  allLit: 'Todas las luces del camino están encendidas.',

  // ── The milestones: a name, and what lights the orb ──
  firstReading: 'Primera lectura',
  firstReadingNote: 'Con cualquier prueba, en cualquier ronda.',
  firstSeal: 'Primer sello',
  firstSealNote: 'Una ronda de calibración marca el cristal.',
  sealed: select({
    resolution: 'Resolución sellada',
    function: 'Función sellada',
    shape: 'Forma sellada',
    colour: 'Color sellado',
    time: 'Ritmo sellado',
  }),
  sealedNote: select({
    resolution: 'Un sello con una lectura de Resolución.',
    function: 'Un sello con una lectura de Función.',
    shape: 'Un sello con una lectura de Forma.',
    colour: 'Un sello con una lectura de Color.',
    time: 'Un sello con una lectura de Ritmo.',
  }),
  firstRhythm: 'Primera toma de ritmo',
  firstRhythmNote: 'Pulso, Partitura, Subdivisión, Deriva o Cuadrícula.',
  firstWild: 'Primera página del cuaderno de campo',
  firstWildNote: 'Una prueba con una de las canciones de ejemplo.',
  firstDesk: 'Primera lectura en la mesa',
  firstDeskNote: 'Color, Peso o Crítica, en la mesa.',
  regulation: 'Treinta días de puesta a punto',
  regulationNote: 'Treinta días con las tres pruebas del día hechas.',
} satisfies Translation<EarPathMessages>)
