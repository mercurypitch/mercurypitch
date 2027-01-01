// ============================================================
// The website's menus, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A group's name is one word (`Du`, `Üben`), so it stands in quotation marks
// after `Gruppe`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AppNavMessages } from './app-nav.messages'

export const MESSAGES = registerCatalog(
  'i18n:app-nav.de',
  {
    // ── The row at the top ──
    expand: 'Gruppe „{group}“ ausklappen',
    collapse: 'Gruppe „{group}“ einklappen',
    moreOf: 'Weitere Tabs der Gruppe „{group}“',

    // ── The door to Drum Night in that row ──
    drums: 'Schlagzeug',
    openDrumRoom: 'Schlagzeug: Raum Drum Night öffnen',
    drumRoom: 'Raum Drum Night',

    // ── A phone's bar and its sheet ──
    bar: 'Hauptnavigation',
    more: 'Mehr',
    moreTabs: 'Mehr Tabs',

    // ── The doors to the three rooms, as rows of that sheet ──
    room: select({
      drum: 'Drum Night',
      piano: 'Piano Night',
      guitar: 'Guitar Night',
    }),
    openRoom: 'Raum auf eigener Seite öffnen',
    openRoomName: '{room}: Raum auf eigener Seite öffnen',
    opening: select({
      drum: 'Drum Night wird geöffnet\u00a0…',
      piano: 'Piano Night wird geöffnet\u00a0…',
      guitar: 'Guitar Night wird geöffnet\u00a0…',
    }),
  } satisfies Translation<AppNavMessages>,
  { sameAsEnglish: ['room'] },
)
