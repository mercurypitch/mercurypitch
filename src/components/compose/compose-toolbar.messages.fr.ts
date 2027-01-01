// ============================================================
// The head of the page Compose, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The four views share one row that never wraps, so each is short: `Mixte`
// is the first two side by side, and `Séance` the editor of a session.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ComposeToolbarMessages } from './compose-toolbar.messages'

export const MESSAGES = registerCatalog('i18n:compose-toolbar.fr', {
  noMelody: 'Aucune mélodie chargée',
  untitled: 'Sans titre',
  views: 'Affichage de l’éditeur',
  pianoRoll: 'Piano roll',
  sheetMusic: 'Partition',
  split: 'Mixte',
  splitName: 'Mixte\u00a0: piano roll et partition côte à côte',
  sessionEditor: 'Séance',
  mode: 'Mode de composition',
  melody: 'Mélodie',
  melodyTip: 'Mélodie\u00a0: une ligne par note',
  drums: 'Batterie',
  drumsTip:
    'Batterie\u00a0: une ligne par instrument (General MIDI), avec des sons de synthèse',
  biggerScreen:
    'La page Composition est pensée pour un écran plus grand. Tourne ton téléphone ou ouvre Mercury Pitch sur un ordinateur pour voir tout le piano\u00a0roll.',
} satisfies Translation<ComposeToolbarMessages>)
