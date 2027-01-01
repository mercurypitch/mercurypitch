// ============================================================
// The head of the page Compose, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The four views share one row that never wraps, so each is one word: `Beide`
// is the first two side by side, and `Sitzung` the editor of a session.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ComposeToolbarMessages } from './compose-toolbar.messages'

export const MESSAGES = registerCatalog('i18n:compose-toolbar.de', {
  noMelody: 'Keine Melodie geladen',
  untitled: 'Ohne Titel',
  views: 'Ansicht des Editors',
  pianoRoll: 'Pianorolle',
  sheetMusic: 'Noten',
  split: 'Beide',
  splitName: 'Beide: Pianorolle und Noten nebeneinander',
  sessionEditor: 'Sitzung',
  mode: 'Modus zum Komponieren',
  melody: 'Melodie',
  melodyTip: 'Melodie: eine Zeile pro Ton',
  drums: 'Schlagzeug',
  drumsTip:
    'Schlagzeug: eine Spur pro Instrument (General MIDI), mit synthetischen Klängen',
  biggerScreen:
    'Die Seite „Komponieren“ ist für einen größeren Bildschirm gemacht. Dreh dein Handy oder öffne Mercury Pitch am Computer, dann siehst du die ganze\u00a0Pianorolle.',
} satisfies Translation<ComposeToolbarMessages>)
