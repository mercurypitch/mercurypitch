// ============================================================
// The head of the page Compose, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The four views share one row that never wraps, so each is short: `Doble` is
// the first two side by side. `Sesión` alone would read as signing in.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ComposeToolbarMessages } from './compose-toolbar.messages'

export const MESSAGES = registerCatalog('i18n:compose-toolbar.es', {
  noMelody: 'Ninguna melodía cargada',
  untitled: 'Sin título',
  views: 'Vista del editor',
  pianoRoll: 'Piano roll',
  sheetMusic: 'Partitura',
  split: 'Doble',
  splitName: 'Doble: piano roll y partitura a la vez',
  sessionEditor: 'Editar sesión',
  mode: 'Modo de composición',
  melody: 'Melodía',
  melodyTip: 'Melodía: una fila por nota',
  drums: 'Batería',
  drumsTip:
    'Batería: un carril por pieza (General MIDI), con sonidos sintetizados',
  biggerScreen:
    'La página Componer está pensada para una pantalla más grande. Gira el teléfono o abre Mercury Pitch en un ordenador para ver el piano\u00a0roll\u00a0completo.',
} satisfies Translation<ComposeToolbarMessages>)
