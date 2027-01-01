// ============================================================
// Karaoke's sections in the side panel, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A setlist and the playlist of the page beside it are one thing,
// `una playlist`. The states agree with `la canzone`. What the singer named
// stands in quotation marks. A playlist never has a million things in it, so
// `many` says what `other` says.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeRailMessages } from './karaoke-rail.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-rail.it', {
  // ── The songs ──
  songs: 'Libreria delle canzoni',
  noSongs: 'Ancora nessuna canzone. Aggiungine una per iniziare.',
  noSongsIn: 'Ancora niente in “{group}”.',
  openTip: 'Apri “{song}” sul palco',
  waitingTip: '{song}: {state}, non ancora disponibile',
  state: select({
    idle: 'in attesa',
    uploading: 'invio',
    processing: 'elaborazione',
    finalizing: 'quasi pronta',
    error: 'errore',
    cancelled: 'annullata',
    interrupted: 'interrotta',
  }),

  // ── The setlists ──
  setlists: 'Playlist per il karaoke',
  items: plural({
    one: '{n}\u00a0elemento',
    many: '{n}\u00a0elementi',
    other: '{n}\u00a0elementi',
  }),
  startTip: 'Avvia “{setlist}” nello studio',
  start: 'Avvia la playlist “{setlist}”',

  // ── The setlist being sung ──
  setlist: 'Playlist per il karaoke',
  next: 'A seguire · {song}',
} satisfies Translation<KaraokeRailMessages>)
