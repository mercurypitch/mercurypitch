// ============================================================
// The website's menus, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A group's name is a word or a verb (`Toi`, `S’amuser`), so it stands in
// quotation marks after `le groupe`. What is left of it is `les autres
// onglets`: `plus d’onglets` can be read as "no more tabs".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AppNavMessages } from './app-nav.messages'

export const MESSAGES = registerCatalog(
  'i18n:app-nav.fr',
  {
    // ── The row at the top ──
    expand: 'Développer le groupe «\u00a0{group}\u00a0»',
    collapse: 'Réduire le groupe «\u00a0{group}\u00a0»',
    moreOf: 'Autres onglets du groupe «\u00a0{group}\u00a0»',

    // ── The door to Drum Night in that row ──
    drums: 'Batterie',
    openDrumRoom: 'Batterie\u00a0: ouvrir la salle Drum Night',
    drumRoom: 'Salle Drum Night',

    // ── A phone's bar and its sheet ──
    bar: 'Navigation principale',
    more: 'Plus',
    moreTabs: 'Plus\u00a0: les autres onglets',

    // ── The doors to the three rooms, as rows of that sheet ──
    room: select({
      drum: 'Drum Night',
      piano: 'Piano Night',
      guitar: 'Guitar Night',
    }),
    openRoom: 'Ouvrir la salle sur sa propre page',
    openRoomName: '{room}\u00a0: ouvrir la salle sur sa propre page',
    opening: select({
      drum: 'Ouverture de Drum Night…',
      piano: 'Ouverture de Piano Night…',
      guitar: 'Ouverture de Guitar Night…',
    }),
  } satisfies Translation<AppNavMessages>,
  { sameAsEnglish: ['room'] },
)
