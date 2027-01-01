// ============================================================
// The website's menus, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The button says `Altro`, so its spoken name begins with that word and then
// says what opens.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AppNavMessages } from './app-nav.messages'

export const MESSAGES = registerCatalog(
  'i18n:app-nav.it',
  {
    // ── The row at the top ──
    expand: 'Espandi il gruppo “{group}”',
    collapse: 'Comprimi il gruppo “{group}”',
    moreOf: 'Altre schede del gruppo “{group}”',

    // ── The door to Drum Night in that row ──
    drums: 'Batteria',
    openDrumRoom: 'Batteria: apri la stanza Drum Night',
    drumRoom: 'Stanza Drum Night',

    // ── A phone's bar and its sheet ──
    bar: 'Navigazione principale',
    more: 'Altro',
    moreTabs: 'Altro: le altre schede',

    // ── The doors to the three rooms, as rows of that sheet ──
    room: select({
      drum: 'Drum Night',
      piano: 'Piano Night',
      guitar: 'Guitar Night',
    }),
    openRoom: 'Apri la stanza in una pagina a sé',
    openRoomName: '{room}: apri la stanza in una pagina a sé',
    opening: select({
      drum: 'Apertura di Drum Night…',
      piano: 'Apertura di Piano Night…',
      guitar: 'Apertura di Guitar Night…',
    }),
  } satisfies Translation<AppNavMessages>,
  { sameAsEnglish: ['room'] },
)
