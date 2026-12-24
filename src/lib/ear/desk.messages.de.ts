// ============================================================
// The mixing desk's bands, faults and drills, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// The faults are adjectives, as a German engineer names one: `mulmig` for
// mud, `topfig` for a boxy sound. They stand bare in a sentence: `Das war
// mulmig: …`. A boost and a shelf are both an `Anhebung`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarDeskMessages } from './desk.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk.de', {
  // ── The six bands ──
  bandWord: select({
    b125: 'Bässe',
    b250: 'Tiefmitten',
    b500: 'Mitten',
    b1k: 'Hochmitten',
    b2k: 'Präsenz',
    b4k: 'Höhen',
  }),

  // ── The six faults ──
  fault: select({
    mud: 'Mulmig',
    box: 'Topfig',
    harsh: 'Harsch',
    sibilance: 'Zischend',
    pumping: 'Pumpend',
    narrow: 'Schmal',
  }),
  faultInLine: select({
    mud: 'mulmig',
    box: 'topfig',
    harsh: 'harsch',
    sibilance: 'zischend',
    pumping: 'pumpend',
    narrow: 'schmal',
  }),
  faultTold: select({
    mud: 'Mulmig: zu viel bei 250\u00a0Hz',
    box: 'Topfig: ein Buckel bei 500\u00a0Hz',
    harsh: 'Harsch: eine Spitze bei 3\u00a0kHz',
    sibilance: 'Zischend: angehobene Höhen ab 8\u00a0kHz',
    pumping: 'Pumpend: ein Kompressor, der im Takt atmet',
    narrow: 'Schmal: das Stereobild zur Mitte gestaucht',
  }),
  faultToldInLine: select({
    mud: 'mulmig: zu viel bei 250\u00a0Hz',
    box: 'topfig: ein Buckel bei 500\u00a0Hz',
    harsh: 'harsch: eine Spitze bei 3\u00a0kHz',
    sibilance: 'zischend: angehobene Höhen ab 8\u00a0kHz',
    pumping: 'pumpend: ein Kompressor, der im Takt atmet',
    narrow: 'schmal: das Stereobild zur Mitte gestaucht',
  }),

  // ── The drills ──
  weight: 'Tiefbass',
  critique: 'Klangfehler',

  // ── Weight's reading, its unit in full ──
  unitShelf: 'dB Anhebung',
} satisfies Translation<EarDeskMessages>)
