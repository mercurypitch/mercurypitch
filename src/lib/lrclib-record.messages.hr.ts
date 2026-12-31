// ============================================================
// A pick from LRCLIB's list, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `{song}` comes with its quotes and its artist, so it stands behind `pjesme`
// or a colon.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LyricsPickMessages } from './lrclib-record.messages'

export const MESSAGES = registerCatalog('i18n:lyrics-pick.hr', {
  // ── The song in the sentences below ──
  named: '„{title}”',
  byArtist: '„{title}”, {artist}',

  // ── LRCLIB answered, and had no lyrics to give ──
  empty:
    'LRCLIB nema tekst pjesme {song}. Odaberi drugu verziju ili dodaj svoj\u00a0tekst.',
  instrumental:
    'LRCLIB kaže da je ovo skladba bez teksta: {song}. Odaberi drugu verziju ili dodaj svoj\u00a0tekst.',
  unreadable:
    'LRCLIB je poslao nešto što nije tekst pjesme {song}. Odaberi drugu verziju ili dodaj svoj\u00a0tekst.',
  http: 'LRCLIB nije poslao tekst pjesme {song} (pogreška\u00a0{status}). Pokušaj ponovo za koji trenutak ili odaberi drugu\u00a0verziju.',

  // ── No answer ──
  timeout:
    'LRCLIB predugo ne odgovara. Provjeri vezu pa ponovo odaberi\u00a0pjesmu.',
  offline: 'LRCLIB nije dostupan. Provjeri vezu pa ponovo odaberi\u00a0pjesmu.',
} satisfies Translation<LyricsPickMessages>)
