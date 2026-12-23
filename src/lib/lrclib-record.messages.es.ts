// ============================================================
// A pick from LRCLIB's list, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LyricsPickMessages } from './lrclib-record.messages'

export const MESSAGES = registerCatalog('i18n:lyrics-pick.es', {
  // ── The song in the sentences below ──
  named: '«{title}»',
  byArtist: '«{title}», de {artist}',

  // ── LRCLIB answered, and had no lyrics to give ──
  empty:
    'LRCLIB no tiene la letra de {song}. Elige otra versión o añade la tuya.',
  instrumental:
    'LRCLIB marca como instrumental {song}: no tiene letra. Elige otra versión o añade la tuya.',
  unreadable:
    'LRCLIB ha enviado algo que no es la letra de {song}. Elige otra versión o añade la tuya.',
  http: 'LRCLIB no ha enviado la letra de {song} (error {status}). Vuelve a probar en un momento o elige otra versión.',

  // ── No answer ──
  timeout:
    'LRCLIB ha tardado demasiado. Comprueba la conexión y vuelve a elegir la canción.',
  offline:
    'LRCLIB no responde. Comprueba la conexión y vuelve a elegir la canción.',
} satisfies Translation<LyricsPickMessages>)
