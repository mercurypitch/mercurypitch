// ============================================================
// Two tabs of the website and one library, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// This tab is `hier` and the other one `dort`, so that no pronoun has to
// choose between the tab, the version and the library. What the older version
// holds is said by what it stops, `die Aktualisierung deiner Bibliothek`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DatabaseLifecycleMessages } from './database-lifecycle.messages'

export const MESSAGES = registerCatalog('i18n:database-lifecycle.de', {
  outOfDate: 'Dieser Tab ist veraltet.',
  outOfDateText:
    'Ein anderer Tab hat Mercury Pitch aktualisiert, während du hier warst. Lade die Seite neu, dann geht es weiter. Es ist nichts verloren\u00a0gegangen.',
  reload: 'Neu laden',
  waiting: 'Dieser Tab wartet auf einen anderen.',
  waitingText:
    'Dort ist noch eine ältere Version von Mercury Pitch offen und blockiert die Aktualisierung deiner Bibliothek. Schließ die anderen Tabs, dann geht es hier weiter. Es ist nichts verloren\u00a0gegangen.',
} satisfies Translation<DatabaseLifecycleMessages>)
