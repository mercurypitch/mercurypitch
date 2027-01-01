// ============================================================
// The Studio's songs in the side panel, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// All of these agree with `la chanson`. A lane is `une piste`, and a song has
// fewer than a hundred, so `many` says what `other` says.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { StudioRailMessages } from './studio-rail.messages'

export const MESSAGES = registerCatalog('i18n:studio-rail.fr', {
  songs: 'Tes chansons',
  list: 'Chansons du studio',
  newSong: 'Nouvelle chanson',

  // ── The labels of a song ──
  empty: 'Vide',
  noLanes: 'Aucune piste',
  lanes: plural({
    one: '{n} piste',
    many: '{n} pistes',
    other: '{n} pistes',
  }),
  open: 'Ouverte',

  // ── The day it was last worked on ──
  today: 'Aujourd’hui',
  yesterday: 'Hier',

  // ── The same row to a screen reader ──
  emptyName: 'vide',
  editedToday: 'modifiée aujourd’hui',
  editedYesterday: 'modifiée hier',
  editedOn: 'modifiée le {date}',
} satisfies Translation<StudioRailMessages>)
