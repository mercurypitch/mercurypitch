// ============================================================
// Karaoke's sections in the side panel, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A setlist and the playlist of the page beside it are one thing,
// `eine Playlist`. What the singer named stands in quotation marks.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeRailMessages } from './karaoke-rail.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-rail.de', {
  // ── The songs ──
  songs: 'Songbibliothek',
  noSongs: 'Noch keine Songs. Lade einen hoch, um loszulegen.',
  noSongsIn: 'Noch nichts in „{group}“.',
  openTip: '„{song}“ auf der Bühne öffnen',
  waitingTip: '{song}: {state}, noch nicht bereit zum Singen',
  state: select({
    idle: 'wartet',
    uploading: 'lädt hoch',
    processing: 'in Arbeit',
    finalizing: 'gleich fertig',
    error: 'Fehler',
    cancelled: 'abgebrochen',
    interrupted: 'unterbrochen',
  }),

  // ── The setlists ──
  setlists: 'Karaoke-Playlists',
  items: plural({ one: '{n} Eintrag', other: '{n} Einträge' }),
  startTip: '„{setlist}“ im Studio starten',
  start: 'Playlist „{setlist}“ starten',

  // ── The setlist being sung ──
  setlist: 'Karaoke-Playlist',
  next: 'Danach · {song}',
} satisfies Translation<KaraokeRailMessages>)
