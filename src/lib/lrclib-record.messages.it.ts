// ============================================================
// A pick from LRCLIB's list, in Italian (it-IT): why no lyrics came
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// The song is `“Title”, Artist`, and a verb after that name would be the
// artist's, so the song closes its sentence or stands behind `il testo di`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LyricsPickMessages } from './lrclib-record.messages'

export const MESSAGES = registerCatalog('i18n:lyrics-pick.it', {
  // ── The song in the sentences below ──
  named: '“{title}”',
  byArtist: '“{title}”, {artist}',

  // ── LRCLIB answered, and had no lyrics to give ──
  empty:
    'LRCLIB non ha il testo di {song}. Scegli un’altra versione o aggiungi il\u00a0tuo.',
  instrumental:
    'Strumentale e senza testo, secondo LRCLIB: {song}. Scegli un’altra versione o aggiungi il\u00a0tuo.',
  unreadable:
    'LRCLIB ha inviato qualcosa che non è il testo di {song}. Scegli un’altra versione o aggiungi il\u00a0tuo.',
  http: 'LRCLIB non ha potuto inviare il testo di {song} (errore\u00a0{status}). Riprova tra un momento o scegli un’altra\u00a0versione.',

  // ── No answer ──
  timeout:
    'LRCLIB ci ha messo troppo. Controlla la connessione e scegli di nuovo la\u00a0canzone.',
  offline:
    'LRCLIB non risponde. Controlla la connessione e scegli di nuovo la\u00a0canzone.',
} satisfies Translation<LyricsPickMessages>)
