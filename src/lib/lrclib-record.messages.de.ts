// ============================================================
// A pick from LRCLIB's list, in German (de-DE): why no lyrics came
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LyricsPickMessages } from './lrclib-record.messages'

export const MESSAGES = registerCatalog('i18n:lyrics-pick.de', {
  // ── The song in the sentences below ──
  named: '„{title}“',
  byArtist: '„{title}“ von {artist}',

  // ── LRCLIB answered, and had no lyrics to give ──
  empty:
    'LRCLIB hat keinen Songtext zu {song}. Wähle eine andere Version oder füge selbst einen hinzu.',
  // `Instrumental` says by itself that there are no words.
  instrumental:
    'LRCLIB führt {song} als Instrumental. Wähle eine andere Version oder füge selbst einen Text hinzu.',
  unreadable:
    'Was LRCLIB zu {song} schickt, ist kein Text. Wähle eine andere Version oder füge selbst einen hinzu.',
  http: 'LRCLIB konnte den Text zu {song} nicht liefern (Fehler {status}). Versuch es in einem Moment noch mal oder wähle eine andere Version.',

  // ── No answer ──
  timeout:
    'LRCLIB antwortet zu langsam. Prüfe deine Verbindung und wähle den Song noch mal.',
  offline:
    'LRCLIB ist nicht erreichbar. Prüfe deine Verbindung und wähle den Song noch mal.',
} satisfies Translation<LyricsPickMessages>)
