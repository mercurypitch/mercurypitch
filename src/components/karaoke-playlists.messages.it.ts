// ============================================================
// The karaoke playlists, in Italian (it-IT): the list, and one opened to edit
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The field asks who sings, so the singer has no gender.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KaraokePlaylistsMessages } from './karaoke-playlists.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-playlists.it', {
  // ── The list ──
  title: 'Playlist per il karaoke',
  add: 'Nuova',
  addTip: 'Crea un’altra playlist',
  none: 'Ancora nessuna playlist',
  noneText:
    'Crea una playlist per mettere in fila le canzoni di una serata\u00a0karaoke.',
  create: 'Crea una playlist',
  newName: 'Nuova playlist',

  // ── One playlist's card ──
  songs: plural({
    one: '{n}\u00a0canzone',
    many: '{n}\u00a0di\u00a0canzoni',
    other: '{n}\u00a0canzoni',
  }),
  startTip: 'Canta la prima canzone della playlist nella stanza Karaoke',
  edit: 'Modifica le canzoni e i gruppi',
  rename: 'Rinomina',
  delete: 'Elimina la playlist',
  save: 'Salva',
  cancel: 'Annulla',

  // ── Deleting one ──
  deleteTitle: 'Eliminare la playlist?',
  deleteText:
    'Eliminare “{playlist}”? Verrà eliminata solo la playlist. Le tue canzoni e le tue registrazioni restano nella\u00a0libreria.',

  // ── The editor: what is in the playlist ──
  autoSave: 'Le modifiche si salvano da sole',
  inPlaylist: 'Nella playlist ({n})',
  // Of the view, `la vista`.
  detailed: 'Dettagliata',
  detailedTip: 'Mostra le frecce per cambiare l’ordine',
  compact: 'Compatta',
  compactTip: 'Vista compatta (senza le frecce per cambiare l’ordine)',
  empty:
    'Aggiungi gruppi o canzoni qui sotto per comporre questa\u00a0playlist.',
  songTag: 'CANZONE',
  groupTag: 'GRUPPO',
  unknownSong: 'Canzone sconosciuta',
  unknownGroup: 'Gruppo sconosciuto',
  moveUp: 'Sposta su',
  moveDown: 'Sposta giù',
  remove: 'Rimuovi',
  groupSinger: 'Chi canta tutto?',
  singer: 'Chi canta?',
  pickGroup: 'Scegli questo gruppo, poi le canzoni qui sotto da aggiungere',
  groupPicked:
    'Gruppo scelto. Ogni canzone che scegli qui sotto entra nel gruppo. Per smettere, scegli di nuovo il\u00a0gruppo.',

  // ── The editor: what can be added ──
  // The two headings under this one name the groups and the songs.
  addTitle: 'Aggiungi alla playlist',
  dropdowns: 'Menu',
  dropdownsTip: 'Scegli dai menu',
  pills: 'Pulsanti',
  pillsTip: 'Scegli con i pulsanti',
  groupsHeading: 'Gruppi',
  songsHeading: 'Canzoni',
  pickHint: 'Scegli un gruppo qui sopra per riempirlo',
  addingInto: 'Aggiungi al gruppo: {group}',
  noSongs: 'Ancora nessuna canzone disponibile.',
  addGroup: '+ Aggiungi un gruppo…',
  addSong: '+ Aggiungi una canzone…',
  groupNotUpdated: 'Il gruppo non è stato aggiornato.',

  // ── Starting it ──
  start: 'Canta la prima canzone',
  songGone: 'Karaoke: canzone non disponibile, si passa alla\u00a0prossima…',
} satisfies Translation<KaraokePlaylistsMessages>)
