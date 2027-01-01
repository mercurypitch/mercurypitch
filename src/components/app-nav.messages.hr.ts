// ============================================================
// The website's menus, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A group's name is a nominative, so it stands in quotation marks behind
// `grupa`. The button says `Više`, so its spoken name begins with that word
// and then says what opens. The three rooms keep their names, and `soba`
// takes the ending in front of them.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AppNavMessages } from './app-nav.messages'

export const MESSAGES = registerCatalog(
  'i18n:app-nav.hr',
  {
    // ── The row at the top ──
    expand: 'Proširi grupu „{group}”',
    collapse: 'Sažmi grupu „{group}”',
    moreOf: 'Ostale kartice grupe „{group}”',

    // ── The door to Drum Night in that row ──
    drums: 'Bubnjevi',
    openDrumRoom: 'Bubnjevi: otvori sobu Drum Night',
    drumRoom: 'Soba Drum Night',

    // ── A phone's bar and its sheet ──
    bar: 'Glavna navigacija',
    more: 'Više',
    moreTabs: 'Više: ostale kartice',

    // ── The doors to the three rooms, as rows of that sheet ──
    room: select({
      drum: 'Drum Night',
      piano: 'Piano Night',
      guitar: 'Guitar Night',
    }),
    openRoom: 'Otvori sobu na zasebnoj stranici',
    openRoomName: '{room}: otvori sobu na zasebnoj stranici',
    opening: select({
      drum: 'Otvaranje sobe Drum Night…',
      piano: 'Otvaranje sobe Piano Night…',
      guitar: 'Otvaranje sobe Guitar Night…',
    }),
  } satisfies Translation<AppNavMessages>,
  { sameAsEnglish: ['room'] },
)
