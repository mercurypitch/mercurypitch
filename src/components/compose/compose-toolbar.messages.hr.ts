// ============================================================
// The head of the page Compose, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The four views share one row that never wraps, so each is short: `Oboje`
// is the first two side by side, and `Redoslijed` the editor of a session,
// where melodies to practice are put in their order. `Vježbanje`, the word for
// a session in a sentence, would read as a place to practice on a tab.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ComposeToolbarMessages } from './compose-toolbar.messages'

export const MESSAGES = registerCatalog('i18n:compose-toolbar.hr', {
  noMelody: 'Nijedna melodija nije učitana',
  untitled: 'Bez naslova',
  views: 'Prikaz uređivača',
  pianoRoll: 'Piano roll',
  sheetMusic: 'Note',
  split: 'Oboje',
  splitName: 'Oboje: piano roll i note jedno pokraj drugog',
  sessionEditor: 'Redoslijed',
  mode: 'Način skladanja',
  melody: 'Melodija',
  melodyTip: 'Melodija: jedan red za svaku notu',
  drums: 'Bubnjevi',
  drumsTip:
    'Bubnjevi: jedan red za svaki instrument (General MIDI), sa sintetiziranim zvukom',
  biggerScreen:
    'Stranica Skladanje napravljena je za veći zaslon. Okreni telefon ili otvori Mercury Pitch na računalu i vidjet ćeš cijeli piano\u00a0roll.',
} satisfies Translation<ComposeToolbarMessages>)
