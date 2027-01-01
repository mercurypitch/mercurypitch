// ============================================================
// Karaoke's sections in the side panel, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A setlist and the playlist of the page beside it are one thing,
// `une playlist`. The states agree with `la chanson`. What the singer named
// stands in quotation marks. A playlist never has a million things in it, so
// `many` says what `other` says.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeRailMessages } from './karaoke-rail.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-rail.fr', {
  // ── The songs ──
  // `Bibliothèque de chansons` is one character too long for the heading.
  songs: 'Bibliothèque',
  noSongs: 'Aucune chanson pour l’instant. Ajoutes-en une pour commencer.',
  noSongsIn: 'Rien dans «\u00a0{group}\u00a0» pour l’instant.',
  openTip: 'Ouvrir «\u00a0{song}\u00a0» sur la scène',
  waitingTip: '{song}\u00a0: {state}, pas encore disponible',
  state: select({
    idle: 'en attente',
    uploading: 'envoi',
    processing: 'traitement',
    finalizing: 'presque prête',
    error: 'erreur',
    cancelled: 'annulée',
    interrupted: 'interrompue',
  }),

  // ── The setlists ──
  setlists: 'Playlists de karaoké',
  items: plural({
    one: '{n} élément',
    many: '{n} éléments',
    other: '{n} éléments',
  }),
  startTip: 'Lancer «\u00a0{setlist}\u00a0» dans le studio',
  start: 'Lancer la playlist «\u00a0{setlist}\u00a0»',

  // ── The setlist being sung ──
  setlist: 'Playlist de karaoké',
  next: 'Ensuite · {song}',
} satisfies Translation<KaraokeRailMessages>)
