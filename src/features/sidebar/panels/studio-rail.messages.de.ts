// ============================================================
// The Studio's songs in the side panel, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A lane is `eine Spur`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { StudioRailMessages } from './studio-rail.messages'

export const MESSAGES = registerCatalog('i18n:studio-rail.de', {
  songs: 'Deine Songs',
  list: 'Songs im Studio',
  newSong: 'Neuer Song',

  // ── The labels of a song ──
  empty: 'Leer',
  noLanes: 'Keine Spuren',
  lanes: plural({ one: '{n} Spur', other: '{n} Spuren' }),
  open: 'Geöffnet',

  // ── The day it was last worked on ──
  today: 'Heute',
  yesterday: 'Gestern',

  // ── The same row to a screen reader ──
  emptyName: 'leer',
  editedToday: 'heute bearbeitet',
  editedYesterday: 'gestern bearbeitet',
  editedOn: 'bearbeitet am {date}',
} satisfies Translation<StudioRailMessages>)
