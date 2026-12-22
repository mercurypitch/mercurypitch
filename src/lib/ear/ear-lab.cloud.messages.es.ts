// ============================================================
// The Ear Lab with songs of one's own, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The same lines as in station-sheet.messages.es.ts and path.messages.es.ts,
// for a singer who can bring a song.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarLabCloudMessages } from './ear-lab.cloud.messages'

export const MESSAGES = registerCatalog('i18n:ear-lab-cloud.es', {
  // ── Merc's line on a station's sheet ──
  colorLine:
    'En Acordes suena uno; en Cadencia, varios seguidos. La mesa pide una canción tuya.',
  wildLine:
    'Tus propias canciones, leídas por las notas en las que cae tu voz.',

  // ── The Field Book with no song yet ──
  noSongs:
    'Aún no hay canciones. Importa una en la sala de Karaoke y su página aparecerá aquí.',

  // ── The Ear Path ──
  firstWildNote: 'Una prueba con una de tus propias canciones.',
} satisfies Translation<EarLabCloudMessages>)
