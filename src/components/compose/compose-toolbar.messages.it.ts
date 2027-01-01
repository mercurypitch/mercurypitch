// ============================================================
// The head of the page Compose, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The four views share one row that never wraps, so each is short: `Mista`
// is the first two side by side, and `Sessione` the editor of a session.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ComposeToolbarMessages } from './compose-toolbar.messages'

export const MESSAGES = registerCatalog('i18n:compose-toolbar.it', {
  noMelody: 'Nessuna melodia caricata',
  untitled: 'Senza titolo',
  views: 'Vista dell’editor',
  pianoRoll: 'Piano roll',
  sheetMusic: 'Spartito',
  split: 'Mista',
  splitName: 'Mista: piano roll e spartito affiancati',
  sessionEditor: 'Sessione',
  mode: 'Modalità di composizione',
  melody: 'Melodia',
  melodyTip: 'Melodia: una riga per nota',
  drums: 'Batteria',
  drumsTip:
    'Batteria: una riga per strumento (General MIDI), con suoni sintetizzati',
  biggerScreen:
    'La pagina Composizione è pensata per uno schermo più grande. Ruota il telefono o apri Mercury Pitch su un computer per vedere tutto il piano\u00a0roll.',
} satisfies Translation<ComposeToolbarMessages>)
