// ============================================================
// The rods' words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitRodsMessages } from './lit-rods.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-rods.de', {
  // ── Drawn ──
  oneIsOff: 'einer dieser vier liegt daneben',
  howFar: select({ early: '{offset} zu früh', late: '{offset} zu spät' }),

  // ── The instrument's name, to a screen reader ──
  atRest: 'Sechs Stäbe auf einem Raster; einer der letzten vier liegt daneben',
  told: select({
    'third-early':
      'Sechs Stäbe auf einem Raster: Der dritte Klick kam {offset} zu früh',
    'third-late':
      'Sechs Stäbe auf einem Raster: Der dritte Klick kam {offset} zu spät',
    'fourth-early':
      'Sechs Stäbe auf einem Raster: Der vierte Klick kam {offset} zu früh',
    'fourth-late':
      'Sechs Stäbe auf einem Raster: Der vierte Klick kam {offset} zu spät',
    'fifth-early':
      'Sechs Stäbe auf einem Raster: Der fünfte Klick kam {offset} zu früh',
    'fifth-late':
      'Sechs Stäbe auf einem Raster: Der fünfte Klick kam {offset} zu spät',
    'sixth-early':
      'Sechs Stäbe auf einem Raster: Der sechste Klick kam {offset} zu früh',
    'sixth-late':
      'Sechs Stäbe auf einem Raster: Der sechste Klick kam {offset} zu spät',
  }),
} satisfies Translation<LitRodsMessages>)
