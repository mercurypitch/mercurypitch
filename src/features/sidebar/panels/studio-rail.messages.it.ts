// ============================================================
// The Studio's songs in the side panel, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// All of these agree with `la canzone`. A lane is `una traccia`, and a song
// has fewer than a hundred, so `many` says what `other` says. No article
// stands before the date: it would be `il` on most days, and `l’` on the 8th.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { StudioRailMessages } from './studio-rail.messages'

export const MESSAGES = registerCatalog('i18n:studio-rail.it', {
  songs: 'Le tue canzoni',
  list: 'Canzoni dello studio',
  newSong: 'Nuova canzone',

  // ── The labels of a song ──
  empty: 'Vuota',
  noLanes: 'Nessuna traccia',
  lanes: plural({
    one: '{n}\u00a0traccia',
    many: '{n}\u00a0tracce',
    other: '{n}\u00a0tracce',
  }),
  open: 'Aperta',

  // ── The day it was last worked on ──
  today: 'Oggi',
  yesterday: 'Ieri',

  // ── The same row to a screen reader ──
  emptyName: 'vuota',
  editedToday: 'modificata oggi',
  editedYesterday: 'modificata ieri',
  editedOn: 'ultima modifica: {date}',
} satisfies Translation<StudioRailMessages>)
