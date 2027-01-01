// ============================================================
// The Studio's songs in the side panel, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// All of these agree with `la canción`. A lane is `una pista`, and a song has
// fewer than a hundred, so `many` says what `other` says.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { StudioRailMessages } from './studio-rail.messages'

export const MESSAGES = registerCatalog('i18n:studio-rail.es', {
  songs: 'Tus canciones',
  list: 'Canciones del estudio',
  newSong: 'Nueva canción',

  // ── The labels of a song ──
  empty: 'Vacía',
  noLanes: 'Sin pistas',
  lanes: plural({
    one: '{n} pista',
    many: '{n} pistas',
    other: '{n} pistas',
  }),
  open: 'Abierta',

  // ── The day it was last worked on ──
  today: 'Hoy',
  yesterday: 'Ayer',

  // ── The same row to a screen reader ──
  emptyName: 'vacía',
  editedToday: 'editada hoy',
  editedYesterday: 'editada ayer',
  editedOn: 'editada el {date}',
} satisfies Translation<StudioRailMessages>)
