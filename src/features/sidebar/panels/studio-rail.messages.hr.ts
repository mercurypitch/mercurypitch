// ============================================================
// The Studio's songs in the side panel, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// All of these agree with `pjesma`, and a lane is `traka`. A date is a
// genitive as the code writes it, which is Croatian for "on that day", so no
// preposition stands before it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { StudioRailMessages } from './studio-rail.messages'

export const MESSAGES = registerCatalog('i18n:studio-rail.hr', {
  songs: 'Tvoje pjesme',
  list: 'Pjesme u studiju',
  newSong: 'Nova pjesma',

  // ── The labels of a song ──
  empty: 'Prazna',
  noLanes: 'Bez traka',
  lanes: plural({
    one: '{n}\u00a0traka',
    few: '{n}\u00a0trake',
    other: '{n}\u00a0traka',
  }),
  open: 'Otvorena',

  // ── The day it was last worked on ──
  today: 'Danas',
  yesterday: 'Jučer',

  // ── The same row to a screen reader ──
  emptyName: 'prazna',
  editedToday: 'izmijenjena danas',
  editedYesterday: 'izmijenjena jučer',
  editedOn: 'izmijenjena {date}',
} satisfies Translation<StudioRailMessages>)
