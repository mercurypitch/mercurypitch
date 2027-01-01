// ============================================================
// The website's menus, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A group's name is one word (`Tú`, `Creatividad`), so a sentence about it
// says `el grupo` before it and sets it in « ».

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AppNavMessages } from './app-nav.messages'

export const MESSAGES = registerCatalog(
  'i18n:app-nav.es',
  {
    // ── The row at the top ──
    expand: 'Desplegar el grupo «{group}»',
    collapse: 'Plegar el grupo «{group}»',
    moreOf: 'Más pestañas del grupo «{group}»',

    // ── The door to Drum Night in that row ──
    drums: 'Batería',
    openDrumRoom: 'Batería: abrir la sala Drum Night',
    drumRoom: 'Sala Drum Night',

    // ── A phone's bar and its sheet ──
    bar: 'Navegación principal',
    more: 'Más',
    moreTabs: 'Más pestañas',

    // ── The doors to the three rooms, as rows of that sheet ──
    room: select({
      drum: 'Drum Night',
      piano: 'Piano Night',
      guitar: 'Guitar Night',
    }),
    openRoom: 'Abrir la sala en su propia página',
    openRoomName: '{room}: abrir la sala en su propia página',
    opening: select({
      drum: 'Abriendo Drum Night…',
      piano: 'Abriendo Piano Night…',
      guitar: 'Abriendo Guitar Night…',
    }),
  } satisfies Translation<AppNavMessages>,
  { sameAsEnglish: ['room'] },
)
